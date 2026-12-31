const NOTES_KEY = 'study_lens_memory_bank_v2';
const CHAT_KEY = 'study_lens_chat_v1';
const SESSIONS_KEY = 'study_lens_sessions_v1';
const PROGRESS_KEY = 'study_lens_progress_v1';
const PROFILE_KEY = 'study_lens_profile_v1';
const FAST_USAGE_KEY = 'study_lens_fast_usage_v1';

export function loadNotes() {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNotes(notes) {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Ignore quota errors
  }
}

export function loadChatHistory() {
  try {
    const raw = localStorage.getItem(CHAT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveChatHistory(messages) {
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
  } catch {
    // Ignore quota errors
  }
}

export function loadSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessions(sessions) {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore quota errors
  }
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { completedTopics: [], unlockedDrills: {} };
    const parsed = JSON.parse(raw);
    return {
      completedTopics: Array.isArray(parsed.completedTopics) ? parsed.completedTopics : [],
      unlockedDrills: parsed.unlockedDrills || {},
    };
  } catch {
    return { completedTopics: [], unlockedDrills: {} };
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors
  }
}

export function loadUserProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { displayName: 'Student' };
    const parsed = JSON.parse(raw);
    return {
      displayName: (parsed.displayName || '').trim() || 'Student',
    };
  } catch {
    return { displayName: 'Student' };
  }
}

export function saveUserProfile(profile) {
  try {
    localStorage.setItem(
      PROFILE_KEY,
      JSON.stringify({
        displayName: (profile.displayName || '').trim() || 'Student',
      })
    );
  } catch {
    // Ignore quota errors
  }
}

/**
 * NOTE: Client-side quotas stored in localStorage are UI/soft limits only.
 * Real rate-limiting and token enforcement require a backend proxy.
 */
export function loadFastUsage() {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const raw = localStorage.getItem(FAST_USAGE_KEY);
    if (!raw) return { date: today, requests: 0, tokens: 0, dailyCap: 50 };
    const parsed = JSON.parse(raw);
    if (parsed.date !== today) {
      return { date: today, requests: 0, tokens: 0, dailyCap: parsed.dailyCap || 50 };
    }
    return {
      date: today,
      requests: Number(parsed.requests) || 0,
      tokens: Number(parsed.tokens) || 0,
      dailyCap: Number(parsed.dailyCap) || 50,
    };
  } catch {
    return { date: today, requests: 0, tokens: 0, dailyCap: 50 };
  }
}

export function saveFastUsage(usage) {
  try {
    localStorage.setItem(FAST_USAGE_KEY, JSON.stringify(usage));
  } catch {
    // Ignore quota errors
  }
}

export function exportNotesAsJSON(notes) {
  const dataStr = JSON.stringify(notes, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `study-lens-memory-bank-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
