const API_KEY_STORAGE = 'study_lens_user_api_key_v1';
const ENDPOINT_STORAGE = 'study_lens_user_endpoint_v1';

export function getOnlineConfig() {
  try {
    return {
      apiKey: localStorage.getItem(API_KEY_STORAGE) || '',
      endpoint: localStorage.getItem(ENDPOINT_STORAGE) || '/api/chat',
    };
  } catch {
    return { apiKey: '', endpoint: '/api/chat' };
  }
}

export function saveOnlineConfig({ apiKey, endpoint }) {
  try {
    if (apiKey !== undefined) {
      if (apiKey.trim()) localStorage.setItem(API_KEY_STORAGE, apiKey.trim());
      else localStorage.removeItem(API_KEY_STORAGE);
    }
    if (endpoint !== undefined) {
      localStorage.setItem(ENDPOINT_STORAGE, endpoint.trim() || '/api/chat');
    }
  } catch {
    // Ignore
  }
}

export async function callFastOnlineChat({ messages, activeTopic, customNotes }) {
  const { apiKey, endpoint } = getOnlineConfig();

  const systemPrompt = [
    'You are Study-Lens Pro, a concise, fresher-friendly AI study tutor.',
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
    .join('\n');

  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const res = await fetch(endpoint || '/api/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.slice(-8).map((m) => ({ role: m.role, content: m.text })),
      ],
    }),
  });

  if (!res.ok) {
    const err = new Error(`Online endpoint returned ${res.status}`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  return (
    data.reply ||
    data.text ||
    data.choices?.[0]?.message?.content ||
    'Received empty response from endpoint.'
  );
}
