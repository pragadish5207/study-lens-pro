/**
 * 100% Offline Local Smart Tutor Engine
 * Explains concepts like teaching a fresher, answers follow-up questions
 * grounded in the active topic & custom notes, and gives worked examples.
 */

export function generateTutorReply(question, activeTopic, customNotes = []) {
  const q = (question || '').trim().toLowerCase();

  if (!activeTopic && customNotes.length === 0) {
    return {
      text: 'Select any built-in subject topic or paste/upload your own `.txt` / `.md` notes in the sidebar, and I will explain it step by step!',
      suggestions: ['Explain this like I am a fresher', 'Show a worked example', 'Key formulas'],
    };
  }

  // If user is asking about a custom note or we have an active topic
  const topicTitle = activeTopic?.title || customNotes[0]?.title || 'your notes';
  const topicSummary = activeTopic?.summary || customNotes[0]?.content || '';
  const keyTerms = activeTopic?.keyTerms || [];
  const formulas = activeTopic?.formulas || [];
  const workedExample = activeTopic?.workedExample;

  // 1. Worked example intent
  if (q.includes('example') || q.includes('solve') || q.includes('step') || q.includes('worked')) {
    if (workedExample) {
      const stepsText = workedExample.steps.map((s, i) => `${i + 1}. ${s}`).join('\n');
      return {
        text: `Here is a step-by-step worked example for **${topicTitle}**:\n\n**Problem:** ${workedExample.problem}\n\n**Solution:**\n${stepsText}`,
        suggestions: ['Explain this like I am a fresher', 'Give me key formulas', 'Test me with a quick check'],
      };
    }
    return {
      text: `For **${topicTitle}**, try breaking the concept into inputs, rules, and output:\n\n1. Identify what is given in your notes.\n2. Apply the core rule: "${topicSummary.slice(0, 140)}..."\n3. Verify your result against the definition.`,
      suggestions: ['Explain this like I am a fresher', 'Summarize key terms'],
    };
  }

  // 2. Formula / equation intent
  if (q.includes('formula') || q.includes('equation') || q.includes('cheat')) {
    if (formulas.length > 0) {
      return {
        text: `Key formulas for **${topicTitle}**:\n\n${formulas.map((f) => `• \`${f}\``).join('\n')}`,
        suggestions: ['Show a worked example', 'Explain this like I am a fresher'],
      };
    }
    return {
      text: `No dedicated mathematical formulas are listed for **${topicTitle}**, but here is the core rule to remember:\n\n> ${topicSummary}`,
      suggestions: ['Show a worked example', 'Summarize key terms'],
    };
  }

  // 3. Key terms / definitions intent
  if (q.includes('term') || q.includes('define') || q.includes('definition') || q.includes('glossary')) {
    if (keyTerms.length > 0) {
      return {
        text: `Key terms in **${topicTitle}**:\n\n${keyTerms
          .map((t) => `• **${t.term}**: ${t.definition}`)
          .join('\n')}`,
        suggestions: ['Show a worked example', 'Give me key formulas'],
      };
    }
  }

  // 4. Fresher / simple explanation intent
  if (q.includes('fresher') || q.includes('simple') || q.includes('beginner') || q.includes('explain') || q.includes('what is')) {
    const termsPreview =
      keyTerms.length > 0
        ? `\n\n**Building Blocks:**\n${keyTerms
            .slice(0, 3)
            .map((t) => `• **${t.term}** — ${t.definition}`)
            .join('\n')}`
        : '';
    return {
      text: `Let’s break down **${topicTitle}** from scratch (fresher-friendly):\n\n${topicSummary}${termsPreview}\n\nWant to see a step-by-step worked example next, or jump into Practice Drills?`,
      suggestions: ['Show a worked example', 'Give me key formulas', 'Summarize key terms'],
    };
  }

  // 5. Grounded keyword search across active topic + custom notes
  const words = q
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const matchingNotes = customNotes.filter((n) =>
    words.some(
      (w) =>
        n.title.toLowerCase().includes(w) ||
        n.content.toLowerCase().includes(w) ||
        (n.topic || '').toLowerCase().includes(w)
    )
  );

  if (matchingNotes.length > 0) {
    const top = matchingNotes[0];
    return {
      text: `Grounded in your saved note **"${top.title}"** (${top.topic || 'General'}):\n\n${top.content}\n\nAsk me for a worked example or switch to **Practice Drills** to test yourself on this!`,
      suggestions: ['Explain this like I am a fresher', 'Show a worked example'],
    };
  }

  const matchingTerm = keyTerms.find((t) =>
    words.some((w) => t.term.toLowerCase().includes(w) || t.definition.toLowerCase().includes(w))
  );

  if (matchingTerm) {
    return {
      text: `**${matchingTerm.term}** (from *${topicTitle}*):\n\n${matchingTerm.definition}`,
      suggestions: ['Show a worked example', 'Explain this like I am a fresher'],
    };
  }

  // Default grounded response
  return {
    text: `Here is how that connects to **${topicTitle}**:\n\n${topicSummary}\n\nTip: You can ask me to *"explain like a fresher"*, *"show a worked example"*, or *"list key formulas"*.`,
    suggestions: ['Explain this like I am a fresher', 'Show a worked example', 'Give me key formulas'],
  };
}

export function evaluateDrillAnswer(userAnswer, drill, isTheory = false) {
  const input = (userAnswer || '').trim().toLowerCase();
  if (!input) {
    return {
      isCorrect: false,
      feedback: 'Please enter an answer before submitting.',
    };
  }

  if (isTheory) {
    const matched = (drill.keywords || []).filter((kw) => input.includes(kw.toLowerCase()));
    const isStrong = matched.length >= 2 || input.length >= 35;
    return {
      isCorrect: isStrong,
      feedback: isStrong
        ? `Great theory response! You hit ${matched.length} key concept(s). Compare your answer with the model solution below.`
        : `Good start, but try to include key concepts like: ${(drill.keywords || []).join(', ')}. Review the step-by-step model answer below.`,
    };
  }

  const normalizedInput = input.replace(/[,₹$%\s]/g, '');
  const normalizedTarget = (drill.answer || '').toLowerCase().replace(/[,₹$%\s]/g, '');
  const keywordMatch = (drill.keywords || []).some((kw) =>
    normalizedInput.includes(kw.toLowerCase().replace(/[,₹$%\s]/g, ''))
  );

  const isCorrect = normalizedInput === normalizedTarget || keywordMatch;

  return {
    isCorrect,
    feedback: isCorrect
      ? 'Correct! You unlocked the next level.'
      : `Not quite. Hint: ${drill.hint || 'Review the formula and try again.'}`,
  };
}
