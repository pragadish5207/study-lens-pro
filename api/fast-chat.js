import crypto from 'node:crypto';

const DAILY_LIMIT = 50;
const COOKIE_NAME = 'slp_uid';

function parseCookies(cookieHeader = '') {
  const out = {};
  cookieHeader.split(';').forEach((part) => {
    const [k, ...v] = part.trim().split('=');
    if (k) out[k] = decodeURIComponent(v.join('='));
  });
  return out;
}

function signId(id, secret) {
  const sig = crypto.createHmac('sha256', secret).update(id).digest('hex').slice(0, 16);
  return `${id}.${sig}`;
}

function verifySignedId(token, secret) {
  if (!token || !token.includes('.')) return null;
  const [id, sig] = token.split('.');
  if (!id || !sig) return null;
  const expected = crypto.createHmac('sha256', secret).update(id).digest('hex').slice(0, 16);
  return sig === expected ? id : null;
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'anon';
}

function getNextUtcMidnightIso() {
  const now = new Date();
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
  return next.toISOString();
}

async function incrementRedisCounter(key) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    if (process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production') {
      throw new Error('Upstash Redis environment variables are missing in production.');
    }
    console.warn('[api/fast-chat] UPSTASH_REDIS_REST_URL/TOKEN not set; skipping Redis rate limit in local dev.');
    return { used: 1, devFallback: true };
  }

  const pipelineRes = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify([
      ['INCR', key],
      ['EXPIRE', key, 86400, 'NX'],
    ]),
  });

  if (!pipelineRes.ok) {
    throw new Error(`Upstash Redis error: ${pipelineRes.status}`);
  }

  const data = await pipelineRes.json();
  const used = Number(data?.[0]?.result ?? 1);
  return { used, devFallback: false };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server GEMINI_API_KEY is not configured.' });
  }

  const signingSecret = process.env.COOKIE_SIGNING_SECRET || 'dev-only-insecure-secret';
  const cookies = parseCookies(req.headers.cookie || '');
  let uid = verifySignedId(cookies[COOKIE_NAME], signingSecret);
  let setCookieHeader = null;

  if (!uid) {
    uid = crypto.randomUUID();
    const signed = signId(uid, signingSecret);
    setCookieHeader = `${COOKIE_NAME}=${encodeURIComponent(signed)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000`;
    if (process.env.NODE_ENV === 'production') {
      setCookieHeader += '; Secure';
    }
  }

  const devBypassSecret = process.env.DEV_BYPASS_SECRET;
  const providedDevKey = req.headers['x-slp-dev-key'];
  const isDevBypass =
    Boolean(devBypassSecret) &&
    typeof providedDevKey === 'string' &&
    providedDevKey.length > 0 &&
    providedDevKey === devBypassSecret;

  const ip = getClientIp(req);
  const identifier = uid || ip;
  const today = new Date().toISOString().slice(0, 10);
  const redisKey = `slp:fast:${identifier}:${today}`;
  const resetAt = getNextUtcMidnightIso();

  let used = 0;
  if (!isDevBypass) {
    try {
      const result = await incrementRedisCounter(redisKey);
      used = result.used;
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Rate limiter unavailable' });
    }
  }

  if (setCookieHeader) {
    res.setHeader('Set-Cookie', setCookieHeader);
  }

  if (!isDevBypass && used > DAILY_LIMIT) {
    res.setHeader('X-RateLimit-Limit', String(DAILY_LIMIT));
    res.setHeader('X-RateLimit-Used', String(DAILY_LIMIT));
    res.setHeader('X-RateLimit-Remaining', '0');
    return res.status(429).json({
      error: 'Daily Fast limit reached',
      limit: DAILY_LIMIT,
      used: DAILY_LIMIT,
      resetAt,
    });
  }

  const remaining = isDevBypass ? DAILY_LIMIT : Math.max(0, DAILY_LIMIT - used);
  res.setHeader('X-RateLimit-Limit', String(DAILY_LIMIT));
  res.setHeader('X-RateLimit-Used', String(used));
  res.setHeader('X-RateLimit-Remaining', String(remaining));

  try {
    const { messages = [] } = req.body || {};
    const contents = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }],
      }));

    const systemMsg = messages.find((m) => m.role === 'system')?.content;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(systemMsg ? { systemInstruction: { parts: [{ text: systemMsg }] } } : {}),
          contents,
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return res.status(geminiRes.status).json({ error: `Gemini API error: ${errText}` });
    }

    const data = await geminiRes.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'No response generated.';

    return res.status(200).json({
      reply,
      used,
      limit: DAILY_LIMIT,
      remaining,
      resetAt,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to call Gemini API' });
  }
}
