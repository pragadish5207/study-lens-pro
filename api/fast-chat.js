import crypto from 'node:crypto';

const GUEST_HOURLY_LIMIT = 20;
const SIGNED_IN_HOURLY_LIMIT = 50;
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

function getHourBucket() {
  return new Date().toISOString().slice(0, 13); // YYYY-MM-DDTHH
}

function getNextUtcHourIso() {
  const now = new Date();
  const next = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours() + 1, 0, 0)
  );
  return next.toISOString();
}

async function verifyGoogleToken(idToken) {
  if (!idToken) return null;
  try {
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    if (!res.ok) return null;
    const payload = await res.json();
    const expectedClientId = process.env.GOOGLE_CLIENT_ID;
    if (expectedClientId && payload.aud !== expectedClientId) {
      return null;
    }
    if (!payload.sub || payload.email_verified === 'false') {
      return null;
    }
    return {
      sub: String(payload.sub),
      email: String(payload.email || '').toLowerCase(),
    };
  } catch {
    return null;
  }
}

function isAdminEmail(email) {
  if (!email) return false;
  const list = String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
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
      ['EXPIRE', key, 3600, 'NX'],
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

  // Optional Google Sign-In verification (never trust email/id from req.body)
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const verifiedUser = bearerToken ? await verifyGoogleToken(bearerToken) : null;

  let tier = 'guest';
  let limit = GUEST_HOURLY_LIMIT;
  let skipLimit = false;
  const hourBucket = getHourBucket();
  const resetAt = getNextUtcHourIso();

  if (verifiedUser && isAdminEmail(verifiedUser.email)) {
    tier = 'admin';
    limit = null;
    skipLimit = true;
  } else if (verifiedUser) {
    tier = 'signed_in';
    limit = SIGNED_IN_HOURLY_LIMIT;
  }

  const ip = getClientIp(req);
  const redisKey =
    tier === 'signed_in'
      ? `slp:fast:u:${verifiedUser.sub}:${hourBucket}`
      : `slp:fast:g:${uid || ip}:${hourBucket}`;

  let used = 0;
  if (!skipLimit) {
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

  if (!skipLimit && used > limit) {
    res.setHeader('X-RateLimit-Limit', String(limit));
    res.setHeader('X-RateLimit-Used', String(limit));
    res.setHeader('X-RateLimit-Remaining', '0');
    return res.status(429).json({
      error: tier === 'guest' ? 'Hourly Guest limit reached (20/hr)' : 'Hourly Fast limit reached (50/hr)',
      tier,
      limit,
      used: limit,
      remaining: 0,
      resetAt,
    });
  }

  const remaining = skipLimit ? null : Math.max(0, limit - used);
  if (!skipLimit) {
    res.setHeader('X-RateLimit-Limit', String(limit));
    res.setHeader('X-RateLimit-Used', String(used));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
  }

  try {
    const { messages = [], mode = 'tutor' } = req.body || {};
    const contents = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }],
      }));

    const sharedRule =
      ' Always switch immediately to any new topic named in the student message. Format formulas in clean Markdown/Unicode (no raw LaTeX dollar-sign syntax).';

    const modeDirectives = {
      concept:
        'Concept Mode: Teach ONE topic at a time like a fresher, explain definitions/formulas clearly with INR ₹ examples where relevant, end with ONE quick check question, and wait for "Next" or "Next topic".' +
        sharedRule,
      practice:
        'Practice Mode: Serve ONE question at a time (Easy -> Medium -> Hard for practical, Very Hard for theory). Never reveal the answer early; grade attempts and explain mistakes step by step.' +
        sharedRule,
      cheat:
        'Cheat Mode (Exam Survival): Deliver concise high-yield cheat sheets only—key formulas, shortcut rules, common exam traps, and high-weight scoring steps. No fluff.' +
        sharedRule,
    };

    const incomingSystem = messages.find((m) => m.role === 'system')?.content;
    const baseDirective = modeDirectives[mode] || sharedRule.trim();
    const systemMsg = incomingSystem
      ? `${sharedRule.trim()}\n\n${baseDirective}\n\n${incomingSystem}`
      : baseDirective;

    const primaryModel = 'gemini-3.5-flash-lite';
    const fallbackModel = process.env.GEMINI_FALLBACK_MODEL || 'gemini-2.5-flash-lite';
    const payload = JSON.stringify({
      ...(systemMsg ? { systemInstruction: { parts: [{ text: systemMsg }] } } : {}),
      contents,
    });

    const callModel = (model) =>
      fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        }
      );

    let geminiRes = null;
    const delays = [0, 500, 1200];
    for (let attempt = 0; attempt < delays.length; attempt++) {
      if (delays[attempt] > 0) {
        await new Promise((r) => setTimeout(r, delays[attempt]));
      }
      geminiRes = await callModel(primaryModel);
      if (geminiRes.status !== 503) break;
    }

    if (geminiRes.status === 503 && fallbackModel && fallbackModel !== primaryModel) {
      geminiRes = await callModel(fallbackModel);
    }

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
      tier,
      used,
      limit,
      remaining,
      resetAt,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to call Gemini API' });
  }
}
