/**
 * Offline-first Mock Exam Generator
 * Generates multiple-choice questions locally from saved notes & topics.
 */

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getFallbackDistractors(excludeTitle) {
  const pool = [
    'Passive Re-reading',
    'Rote Memorization',
    'Cramming Session',
    'Linear Note-Taking',
    'Cognitive Overload',
    'Context Switching',
    'Surface Processing',
  ].filter((item) => item.toLowerCase() !== excludeTitle.toLowerCase());
  return shuffleArray(pool).slice(0, 3);
}

export function generateMockExam(notes, options = {}) {
  const { weakOnly = false, count = 5 } = options;

  const sourceNotes = weakOnly ? notes.filter((n) => n.isWeak) : notes;
  if (sourceNotes.length === 0) return [];

  const selected = shuffleArray(sourceNotes).slice(0, Math.min(count, sourceNotes.length));

  return selected.map((note, idx) => {
    const otherTitles = notes
      .filter((n) => n.id !== note.id)
      .map((n) => n.title);

    const distractors =
      otherTitles.length >= 3
        ? shuffleArray(otherTitles).slice(0, 3)
        : [
            ...otherTitles,
            ...getFallbackDistractors(note.title).slice(0, 3 - otherTitles.length),
          ];

    const choices = shuffleArray([note.title, ...distractors]);

    // Create a clean prompt from the note's content
    const snippet =
      note.content.length > 180
        ? note.content.slice(0, 177).trim() + '...'
        : note.content;

    return {
      id: `q-${note.id}-${idx}`,
      noteId: note.id,
      topic: note.topic || 'General',
      isWeak: Boolean(note.isWeak),
      question: `Which concept in "${note.topic || 'General'}" is best described by: "${snippet}"`,
      choices,
      correctAnswer: note.title,
      explanation: note.content,
    };
  });
}
