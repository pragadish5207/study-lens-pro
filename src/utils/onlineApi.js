import { getModePrompt } from './modePrompts';

const BYOK_KEY_STORAGE = 'study_lens_byok_key_v1';
const BYOK_REMEMBER_STORAGE = 'study_lens_byok_remember_v1';
const DEV_KEY_STORAGE = 'study_lens_dev_key_v1';

export function getDevKey() {
  try {
    return sessionStorage.getItem(DEV_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function saveDevKey(devKey) {
  try {
    const clean = (devKey || '').trim();
    if (clean) sessionStorage.setItem(DEV_KEY_STORAGE, clean);
    else sessionStorage.removeItem(DEV_KEY_STORAGE);
  } catch {
    // Ignore
  }
}

export function getByokConfig() {
  try {
    const remember = localStorage.getItem(BYOK_REMEMBER_STORAGE) === 'true';
    const apiKey =
      (remember ? localStorage.getItem(BYOK_KEY_STORAGE) : sessionStorage.getItem(BYOK_KEY_STORAGE)) ||
      localStorage.getItem(BYOK_KEY_STORAGE) ||
      sessionStorage.getItem(BYOK_KEY_STORAGE) ||
      '';
    return { apiKey, remember };
  } catch {
    return { apiKey: '', remember: false };
  }
}

export function saveByokConfig({ apiKey, remember }) {
  try {
    const cleanKey = (apiKey || '').trim();
    localStorage.setItem(BYOK_REMEMBER_STORAGE, remember ? 'true' : 'false');
    if (!cleanKey) {
      sessionStorage.removeItem(BYOK_KEY_STORAGE);
      localStorage.removeItem(BYOK_KEY_STORAGE);
      return;
    }
    if (remember) {
      localStorage.setItem(BYOK_KEY_STORAGE, cleanKey);
      sessionStorage.removeItem(BYOK_KEY_STORAGE);
    } else {
      sessionStorage.setItem(BYOK_KEY_STORAGE, cleanKey);
      localStorage.removeItem(BYOK_KEY_STORAGE);
    }
  } catch {
    // Ignore storage errors
  }
}

export function forgetByokKey() {
  try {
    sessionStorage.removeItem(BYOK_KEY_STORAGE);
    localStorage.removeItem(BYOK_KEY_STORAGE);
    localStorage.removeItem(BYOK_REMEMBER_STORAGE);
  } catch {
    // Ignore
  }
}

export async function testByokKey(apiKey) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) return { ok: false, message: 'Enter an API key first.' };
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(cleanKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Reply with OK' }] }],
        }),
      }
    );
    if (!res.ok) {
      return { ok: false, message: `Key rejected (HTTP ${res.status}).` };
    }
    return { ok: true, message: 'Key verified! BYOK is ready.' };
  } catch (err) {
    return { ok: false, message: err?.message || 'Network error testing key.' };
  }
}

function normalizeModeKey(mode) {
  if (mode === 'drills') return 'practice';
  if (mode === 'cheatsheet') return 'cheat';
  return mode || 'tutor';
}

export async function callFastOnlineChat({ messages, activeTopic, customNotes, activeMode = 'tutor' }) {
  const { apiKey } = getByokConfig();
  const modeKey = normalizeModeKey(activeMode);

  const systemPrompt = [
    getModePrompt(modeKey),
    activeTopic
      ? `Active Topic: ${activeTopic.title} (${activeTopic.subject}). Summary: ${activeTopic.summary}`
      : '',
    customNotes?.length
      ? `User Notes: ${customNotes
          .slice(0, 3)
          .map((n) => `${n.title}: ${n.content}`)
          .join(' | ')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  // 1. BYOK Bypass: call Gemini directly from browser
  if (apiKey) {
    const contents = messages
      .slice(-8)
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      }));

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
        }),
      }
    );

    if (!res.ok) {
      const err = new Error(`BYOK Gemini error (${res.status})`);
      err.status = res.status;
      throw err;
    }

    const data = await res.json();
    return {
      reply: data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.',
      byok: true,
    };
  }

  // 2. Shared/Demo Server Route (/api/fast-chat) with hourly Redis limits
  const devKey = getDevKey();
  const headers = { 'Content-Type': 'application/json' };
  if (devKey) headers['X-SLP-Dev-Key'] = devKey;

  try {
    const rawAuth = sessionStorage.getItem('study_lens_google_auth_v1');
    if (rawAuth) {
      const parsed = JSON.parse(rawAuth);
      if (parsed?.idToken) {
        headers.Authorization = `Bearer ${parsed.idToken}`;
      }
    }
  } catch {
    // Ignore
  }

  const res = await fetch('/api/fast-chat', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      mode: modeKey,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.slice(-8).map((m) => ({ role: m.role, content: m.text })),
      ],
    }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || `Server returned ${res.status}`);
    err.status = res.status;
    err.limitData = data;
    throw err;
  }

  return {
    reply: data.reply || 'No response generated.',
    tier: data.tier || 'guest',
    used: data.used,
    limit: data.limit,
    remaining: data.remaining,
    resetAt: data.resetAt,
    byok: false,
  };
}
