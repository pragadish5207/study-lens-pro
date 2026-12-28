import React, { useState, useEffect } from 'react';
import { Dumbbell, Lock, CheckCircle2, XCircle, ArrowRight, Flame } from 'lucide-react';
import { evaluateDrillAnswer } from '../utils/tutorEngine';

const LEVELS = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
  { id: 'veryHardTheory', label: 'Very Hard (Theory)' },
];

export default function PracticeDrillsView({
  activeTopic,
  unlockedLevel = 0,
  onUnlockLevel,
}) {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    setCurrentLevelIdx(0);
    setAnswer('');
    setResult(null);
  }, [activeTopic?.id]);

  if (!activeTopic?.drills) return null;

  const level = LEVELS[currentLevelIdx];
  const drill = activeTopic.drills[level.id];
  const isTheory = level.id === 'veryHardTheory';

  const handleSubmit = (e) => {
    e.preventDefault();
    const evalResult = evaluateDrillAnswer(answer, drill, isTheory);
    setResult(evalResult);
    if (evalResult.isCorrect && currentLevelIdx >= unlockedLevel) {
      onUnlockLevel(activeTopic.id, currentLevelIdx + 1);
    }
  };

  const handleSelectLevel = (idx) => {
    if (idx > unlockedLevel && idx !== 3) return;
    setCurrentLevelIdx(idx);
    setAnswer('');
    setResult(null);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      {/* Level Stepper */}
      <div className="flex flex-wrap items-center gap-2">
        {LEVELS.map((lvl, idx) => {
          const isLocked = idx > unlockedLevel && idx !== 3;
          const isActive = idx === currentLevelIdx;
          return (
            <button
              key={lvl.id}
              type="button"
              disabled={isLocked}
              onClick={() => handleSelectLevel(idx)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                isActive
                  ? 'bg-violet-600 border-violet-500 text-white cursor-pointer'
                  : isLocked
                  ? 'bg-zinc-900/40 border-zinc-800/60 text-zinc-600 cursor-not-allowed'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700 cursor-pointer'
              }`}
            >
              {isLocked ? (
                <Lock className="w-3 h-3" />
              ) : lvl.id === 'veryHardTheory' ? (
                <Flame className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Dumbbell className="w-3.5 h-3.5" />
              )}
              {lvl.label}
            </button>
          );
        })}
      </div>

      {/* Single Problem Card */}
      <div className="rounded-2xl bg-zinc-900/75 border border-zinc-800 p-6 space-y-5">
        <div>
          <span className="text-xs font-semibold text-violet-400">
            {activeTopic.title} · {level.label}
          </span>
          <h2 className="text-base font-semibold text-zinc-100 mt-2 leading-relaxed">
            {drill.prompt}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {isTheory ? (
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={4}
              placeholder="Write your theory explanation..."
              className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
            />
          ) : (
            <input
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Enter your answer..."
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
            />
          )}

          <div className="flex items-center justify-between gap-3">
            <button
              type="submit"
              disabled={!answer.trim()}
              className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Submit & Check
            </button>

            {result?.isCorrect && currentLevelIdx < 2 && (
              <button
                type="button"
                onClick={() => handleSelectLevel(currentLevelIdx + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                Next Level
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>

        {/* Step-by-step Feedback */}
        {result && (
          <div
            className={`rounded-xl p-4 border space-y-2 ${
              result.isCorrect
                ? 'bg-emerald-950/20 border-emerald-500/30'
                : 'bg-red-950/20 border-red-500/30'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold">
              {result.isCorrect ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <XCircle className="w-4 h-4 text-red-400" />
              )}
              <span className={result.isCorrect ? 'text-emerald-200' : 'text-red-200'}>
                {result.feedback}
              </span>
            </div>

            {(result.isCorrect || isTheory) && drill.solutionSteps && (
              <div className="pt-2 border-t border-zinc-800/70 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Step-by-Step Solution
                </p>
                {drill.solutionSteps.map((s, i) => (
                  <p key={i} className="text-xs text-zinc-300">
                    {s}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
