import React, { useState } from 'react';
import { FileText, Copy, Check, Printer } from 'lucide-react';

export default function CheatSheetView({ activeTopic }) {
  const [copied, setCopied] = useState(false);

  if (!activeTopic) return null;

  const handleCopyAll = async () => {
    const text = [
      `${activeTopic.title} (${activeTopic.subject})`,
      '',
      'FORMULAS:',
      ...(activeTopic.formulas || ['No formulas listed']),
      '',
      'KEY TERMS:',
      ...(activeTopic.keyTerms || []).map((t) => `- ${t.term}: ${t.definition}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-medium text-violet-300">{activeTopic.subject}</span>
          <h1 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-violet-400" />
            {activeTopic.title} — Single-Page Cheat Sheet
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Sheet'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Formulas */}
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-5 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
            Key Formulas & Rules
          </h2>
          {activeTopic.formulas?.length > 0 ? (
            <ul className="space-y-2">
              {activeTopic.formulas.map((f, idx) => (
                <li
                  key={idx}
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-emerald-300"
                >
                  {f}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-zinc-400">No formulas for this topic.</p>
          )}
        </div>

        {/* Key Terms */}
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-5 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
            Key Terms
          </h2>
          <div className="space-y-2.5">
            {(activeTopic.keyTerms || []).map((t) => (
              <div key={t.term} className="border-b border-zinc-800/70 pb-2 last:border-0 last:pb-0">
                <p className="text-xs font-semibold text-zinc-100">{t.term}</p>
                <p className="text-xs text-zinc-400 mt-0.5">{t.definition}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
