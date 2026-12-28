import React from 'react';
import { BookOpen, AlertTriangle, Lightbulb, Sparkles, CheckCircle2 } from 'lucide-react';

export default function ConceptGuideView({ notes, selectedNote, onSelectNote, onToggleWeak, onLoadSamples }) {
  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 max-w-md mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4">
          <BookOpen className="w-7 h-7 text-violet-400" />
        </div>
        <h2 className="text-lg font-semibold text-zinc-100">Concept Guide</h2>
        <p className="text-sm text-zinc-400 mt-2">
          Add study notes to your Knowledge Memory Bank to generate structured concept breakdowns, key takeaways, and self-check prompts offline.
        </p>
        <button
          type="button"
          onClick={onLoadSamples}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Load Sample Notes
        </button>
      </div>
    );
  }

  const activeNote = selectedNote || notes[0];
  const sentences = activeNote.content
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Note Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {notes.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => onSelectNote(n.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer border ${
              n.id === activeNote.id
                ? 'bg-violet-600/20 border-violet-500/50 text-violet-200'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {n.title}
          </button>
        ))}
      </div>

      {/* Main Concept Card */}
      <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-violet-500/15 text-violet-300 text-xs font-medium mb-2">
              {activeNote.topic || 'General'}
            </span>
            <h1 className="text-2xl font-bold text-zinc-100">{activeNote.title}</h1>
          </div>
          <button
            type="button"
            onClick={() => onToggleWeak(activeNote.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              activeNote.isWeak
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:border-amber-500/40'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            {activeNote.isWeak ? 'Tagged as Weak Topic' : 'Mark as Weak Topic'}
          </button>
        </div>

        {/* Core Explanation */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-violet-400" />
            Core Explanation
          </h3>
          <p className="text-sm leading-relaxed text-zinc-200 bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/80">
            {activeNote.content}
          </p>
        </div>

        {/* Key Takeaways */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Key Takeaways
          </h3>
          <ul className="space-y-2">
            {(sentences.length > 0 ? sentences : [activeNote.content]).map((s, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-zinc-300 bg-zinc-950/40 px-4 py-2.5 rounded-xl border border-zinc-800/60"
              >
                <span className="text-violet-400 font-semibold text-xs mt-0.5">{idx + 1}.</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Active Recall Prompt */}
        <div className="rounded-xl bg-violet-950/20 border border-violet-500/20 p-4 flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-semibold text-violet-200">Self-Check Prompt</h4>
            <p className="text-xs text-zinc-300 mt-1">
              Without looking at the note above, how would you explain <strong>{activeNote.title}</strong> in one simple sentence to a beginner?
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
