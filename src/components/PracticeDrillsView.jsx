import React, { useState } from 'react';
import { Dumbbell, Eye, EyeOff, RotateCcw, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';

export default function PracticeDrillsView({ notes, onSetWeak, onLoadSamples }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 max-w-md mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4">
          <Dumbbell className="w-7 h-7 text-violet-400" />
        </div>
        <h2 className="text-lg font-semibold text-zinc-100">Practice Drills</h2>
        <p className="text-sm text-zinc-400 mt-2">
          Save notes in your Knowledge Memory Bank to practice active-recall drills and automatically flag weak topics.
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

  const safeIndex = index % notes.length;
  const current = notes[safeIndex];

  const handleNext = (markWeak) => {
    if (typeof markWeak === 'boolean') {
      onSetWeak(current.id, markWeak);
    }
    setRevealed(false);
    setIndex((prev) => (prev + 1) % notes.length);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto flex flex-col justify-center min-h-[75vh] space-y-6">
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span>
          Drill {safeIndex + 1} of {notes.length}
        </span>
        <button
          type="button"
          onClick={() => {
            setIndex(0);
            setRevealed(false);
          }}
          className="inline-flex items-center gap-1 hover:text-zinc-200 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restart
        </button>
      </div>

      {/* Flashcard */}
      <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-8 space-y-6 shadow-xl">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-0.5 rounded-md bg-violet-500/15 text-violet-300 text-xs font-medium">
            {current.topic || 'General'}
          </span>
          {current.isWeak && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 text-xs font-medium">
              <AlertTriangle className="w-3 h-3" />
              Weak Topic
            </span>
          )}
        </div>

        <div className="py-4">
          <p className="text-xs uppercase tracking-wider text-zinc-500 mb-2">Recall the explanation for:</p>
          <h2 className="text-2xl font-bold text-zinc-100">{current.title}</h2>
        </div>

        {revealed ? (
          <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 text-sm text-zinc-200 leading-relaxed">
            {current.content}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            Reveal Answer
          </button>
        )}

        {revealed && (
          <div className="space-y-2 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleNext(true)}
                className="py-2.5 px-4 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4" />
                Needs Review (Mark Weak)
              </button>
              <button
                type="button"
                onClick={() => handleNext(false)}
                className="py-2.5 px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Got It! Next
              </button>
            </div>
            <button
              type="button"
              onClick={() => setRevealed(false)}
              className="w-full py-1.5 text-xs text-zinc-500 hover:text-zinc-300 inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <EyeOff className="w-3.5 h-3.5" />
              Hide Answer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
