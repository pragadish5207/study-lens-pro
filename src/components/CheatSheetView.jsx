import React, { useState } from 'react';
import { FileText, AlertTriangle, Copy, Check, Sparkles } from 'lucide-react';

export default function CheatSheetView({ notes, onLoadSamples }) {
  const [copiedId, setCopiedId] = useState(null);
  const [onlyWeak, setOnlyWeak] = useState(false);

  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 max-w-md mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4">
          <FileText className="w-7 h-7 text-violet-400" />
        </div>
        <h2 className="text-lg font-semibold text-zinc-100">Cheat Sheet</h2>
        <p className="text-sm text-zinc-400 mt-2">
          Your saved notes will automatically condense into a scannable, high-density cheat sheet here.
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

  const displayed = onlyWeak ? notes.filter((n) => n.isWeak) : notes;

  const handleCopy = async (note) => {
    try {
      await navigator.clipboard.writeText(`${note.title} (${note.topic}): ${note.content}`);
      setCopiedId(note.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-zinc-100">Quick-Reference Cheat Sheet</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            {displayed.length} {displayed.length === 1 ? 'card' : 'cards'} ready for rapid review
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnlyWeak((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            onlyWeak
              ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
              : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          {onlyWeak ? 'Showing Weak Topics Only' : 'Filter: Weak Topics'}
        </button>
      </div>

      {displayed.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-10 text-center">
          <p className="text-sm text-zinc-400">No weak topics tagged yet. Great job—or tag a note in the Memory Bank to focus on it here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayed.map((note) => (
            <div
              key={note.id}
              className={`rounded-2xl p-4 border transition-colors ${
                note.isWeak
                  ? 'bg-amber-950/15 border-amber-500/30'
                  : 'bg-zinc-900/60 border-zinc-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-[11px] font-medium text-violet-300">
                    {note.topic || 'General'}
                  </span>
                  <h3 className="text-base font-semibold text-zinc-100">{note.title}</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  {note.isWeak && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-semibold">
                      WEAK
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopy(note)}
                    title="Copy note"
                    className="p-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 transition-colors cursor-pointer"
                  >
                    {copiedId === note.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-zinc-300">{note.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
