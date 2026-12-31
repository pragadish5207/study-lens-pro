const LAST_WELCOME_KEY = 'study_lens_last_welcome_idx_v1';

const WELCOME_POOL = [
  { headline: 'Ready to master something new?', subtitle: 'Paste your notes or ask a question to begin.' },
  { headline: 'What are we conquering today?', subtitle: 'Drop a topic, upload a file, or test yourself.' },
  { headline: 'Small steps, big clarity.', subtitle: 'Let’s break down your toughest concepts together.' },
  { headline: 'Your quiet study space is ready.', subtitle: 'Offline-first, distraction-free, and built for focus.' },
  { headline: 'Turn complex notes into clear ideas.', subtitle: 'Ask anything or switch modes right from the prompt bar.' },
  { headline: 'Let’s make today’s study session count.', subtitle: 'Start with a concept, a drill, or a quick mock exam.' },
  { headline: 'Curiosity is your superpower.', subtitle: 'What topic is on your mind right now?' },
  { headline: 'One concept at a time.', subtitle: 'Paste your material and we’ll build from the ground up.' },
  { headline: 'Sharpen your understanding.', subtitle: 'Practice active recall or generate a cheat sheet.' },
  { headline: 'No rush—just steady progress.', subtitle: 'Ask a follow-up or upload your study notes.' },
  { headline: 'Build lasting memory, not cramming.', subtitle: 'Tag weak areas and revisit them anytime.' },
  { headline: 'Every expert was once a fresher.', subtitle: 'Ask for a simple, step-by-step explanation.' },
  { headline: 'Focus mode: on.', subtitle: 'Your notes stay private and local in your browser.' },
  { headline: 'Ready for a quick brain warm-up?', subtitle: 'Try a Practice Drill or a 5-question Mock Exam.' },
  { headline: 'Let’s untangle the hard parts.', subtitle: 'Paste a paragraph you find confusing.' },
  { headline: 'Clarity beats memorization.', subtitle: 'Explore the why behind every formula and rule.' },
  { headline: 'Your personal study partner.', subtitle: 'Switch between Fast Mode (Online Mode) and Offline Mode (Privacy Mode) anytime.' },
  { headline: 'What’s the goal for this session?', subtitle: 'Learn a concept, drill problems, or review weak topics.' },
];

export function getNextWelcomeMessage() {
  const hour = new Date().getHours();
  const timePrefix =
    hour < 12 ? 'Good morning!' : hour < 17 ? 'Good afternoon!' : 'Good evening!';

  let lastIdx = -1;
  try {
    const raw = localStorage.getItem(LAST_WELCOME_KEY);
    if (raw !== null) lastIdx = parseInt(raw, 10);
  } catch {
    // Ignore storage errors
  }

  let nextIdx = Math.floor(Math.random() * WELCOME_POOL.length);
  if (nextIdx === lastIdx) {
    nextIdx = (nextIdx + 1) % WELCOME_POOL.length;
  }

  try {
    localStorage.setItem(LAST_WELCOME_KEY, String(nextIdx));
  } catch {
    // Ignore storage errors
  }

  const chosen = WELCOME_POOL[nextIdx];
  return {
    headline: `${timePrefix} ${chosen.headline}`,
    subtitle: chosen.subtitle,
  };
}
