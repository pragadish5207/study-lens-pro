const GOOGLE_AUTH_KEY = 'study_lens_google_auth_v1';

function decodeJwtPayload(token) {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function getGoogleAuth() {
  try {
    const raw = sessionStorage.getItem(GOOGLE_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.idToken) return null;
    const payload = decodeJwtPayload(parsed.idToken);
    if (payload?.exp && payload.exp * 1000 < Date.now()) {
      sessionStorage.removeItem(GOOGLE_AUTH_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveGoogleAuth(idToken) {
  const payload = decodeJwtPayload(idToken);
  if (!payload?.sub) return null;
  const auth = {
    idToken,
    email: payload.email || '',
    name: payload.name || payload.email || 'Google User',
    picture: payload.picture || '',
  };
  try {
    sessionStorage.setItem(GOOGLE_AUTH_KEY, JSON.stringify(auth));
  } catch {
    // Ignore
  }
  return auth;
}

export function clearGoogleAuth() {
  try {
    sessionStorage.removeItem(GOOGLE_AUTH_KEY);
  } catch {
    // Ignore
  }
}

export function loadGoogleGsiScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve(window.google.accounts.id);
      return;
    }
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google?.accounts?.id));
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google?.accounts?.id);
    script.onerror = () => reject(new Error('Failed to load Google Sign-In script.'));
    document.head.appendChild(script);
  });
}

export function getGoogleClientId() {
  return import.meta.env?.VITE_GOOGLE_CLIENT_ID || '';
}
