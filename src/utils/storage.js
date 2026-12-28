const STORAGE_KEY = 'study_lens_memory_bank_v1';

export const SAMPLE_NOTES = [
  {
    id: 'note-1',
    title: 'Spaced Repetition',
    topic: 'Cognitive Science',
    content: 'Spaced repetition is an evidence-based learning technique that incorporates increasing intervals of time between subsequent review of previously learned material to exploit the psychological spacing effect.',
    isWeak: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'note-2',
    title: 'Active Recall',
    topic: 'Study Methods',
    content: 'Active recall is a principle of efficient learning that claims the need to actively stimulate memory during the learning process, such as testing yourself with flashcards rather than passively re-reading notes.',
    isWeak: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'note-3',
    title: 'Pomodoro Technique',
    topic: 'Productivity',
    content: 'The Pomodoro Technique uses a timer to break work into intervals, traditionally 25 minutes in length, separated by short 5-minute breaks to maintain high focus and prevent mental fatigue.',
    isWeak: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'note-4',
    title: 'Feynman Technique',
    topic: 'Study Methods',
    content: 'The Feynman Technique is a mental model for learning where you explain a concept in plain, simple language as if teaching a beginner, which quickly exposes gaps in your own understanding.',
    isWeak: true,
    createdAt: new Date().toISOString(),
  },
];

export function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNotes(notes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors gracefully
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
