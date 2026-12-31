import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Lightbulb,
  FileText,
  Copy,
  Check,
  Printer,
} from 'lucide-react';

export default function ConceptGuideView({
  activeTopic,
  onNextTopic,
  onMarkComplete,
  isCompleted,
}) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [checked, setChecked] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSelectedOption(null);
    setChecked(false);
    setShowCheatSheet(false);
    setCopied(false);
  }, [activeTopic?.id]);

  if (!activeTopic) return null;

  const check = activeTopic.understandingCheck;
  const isCorrect = selectedOption === check?.correctIndex;

  const handleCopySheet = async () => {
    const text = [
      `${activeTopic.title} (${activeTopic.subject})`,
      '',
      'SUMMARY:',
      activeTopic.summary || '',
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
    <div
      className="p-6 max-w-3xl mx-auto space-y-6"
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
    >
      <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-violet-500/15 text-violet-300 text-xs font-medium mb-2">
              {activeTopic.subject}
            </span>
            <h1 className="text-2xl font-bold text-zinc-100">{activeTopic.title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isCompleted && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Completed
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowCheatSheet((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                showCheatSheet
                  ? 'bg-violet-600/20 border-violet-500/50 text-violet-200'
                  : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              {showCheatSheet ? 'Study View' : 'Cheat Sheet'}
            </button>
            <button
              type="button"
              onClick={onNextTopic}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Next Topic
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {showCheatSheet && (
          <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                Single-Page Cheat Sheet
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySheet}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-medium cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied!' : 'Copy Sheet'}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-medium cursor-pointer"
                >
                  <Printer className="w-3 h-3" />
                  Print
                </button>
              </div>
            </div>
            {activeTopic.formulas?.length > 0 && (
              <ul className="space-y-1.5">
                {activeTopic.formulas.map((f, i) => (
                  <li
                    key={i}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 font-mono text-xs text-emerald-300"
                  >
                    {f}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Fresher-friendly breakdown */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-violet-400" />
            Fresher-Friendly Breakdown
          </h3>
          <p className="text-sm leading-relaxed text-zinc-200 bg-zinc-950/60 p-4 rounded-xl border border-zinc-800">
            {activeTopic.summary}
          </p>
        </div>

        {/* Key Terms */}
        {activeTopic.keyTerms?.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Key Terms
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeTopic.keyTerms.map((item) => (
                <div
                  key={item.term}
                  className="p-3 rounded-xl bg-zinc-950/50 border border-zinc-800/80"
                >
                  <p className="text-xs font-semibold text-violet-300">{item.term}</p>
                  <p className="text-xs text-zinc-400 mt-1">{item.definition}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Worked Example */}
        {activeTopic.workedExample && (
          <div className="rounded-xl bg-zinc-950/60 border border-zinc-800 p-4 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5" />
              Step-by-Step Worked Example
            </h3>
            <p className="text-xs font-medium text-zinc-200">
              {activeTopic.workedExample.problem}
            </p>
            <ol className="space-y-1 pt-1">
              {activeTopic.workedExample.steps.map((step, i) => (
                <li key={i} className="text-xs text-zinc-300">
                  {i + 1}. {step}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Quick Understanding Check */}
        {check && (
          <div className="rounded-xl bg-violet-950/20 border border-violet-500/25 p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
              Quick Understanding Check
            </h3>
            <p className="text-sm font-medium text-zinc-100">{check.question}</p>
            <div className="space-y-2">
              {check.options.map((opt, idx) => {
                let style = 'bg-zinc-950/70 border-zinc-800 text-zinc-300 hover:border-zinc-600';
                if (checked) {
                  if (idx === check.correctIndex) {
                    style = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200';
                  } else if (idx === selectedOption) {
                    style = 'bg-red-500/15 border-red-500/50 text-red-200';
                  }
                } else if (selectedOption === idx) {
                  style = 'bg-violet-600/20 border-violet-500 text-violet-200';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={checked}
                    onClick={() => setSelectedOption(idx)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {!checked ? (
              <button
                type="button"
                disabled={selectedOption === null}
                onClick={() => {
                  setChecked(true);
                  if (selectedOption === check.correctIndex) {
                    onMarkComplete(activeTopic.id);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
              >
                Check Answer
              </button>
            ) : (
              <div className="flex items-start gap-2 text-xs pt-1">
                {isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                )}
                <p className={isCorrect ? 'text-emerald-200' : 'text-red-200'}>
                  {check.explanation}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
