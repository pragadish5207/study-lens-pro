import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { generateMockExam } from '../utils/examGenerator';

export default function MockExamView({
  builtInTopics,
  customNotes,
  onSaveMistakeToWeakBank,
}) {
  const [source, setSource] = useState('builtin'); // 'builtin' | 'notes'
  const [isTimed, setIsTimed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isTimed || questions.length === 0 || submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isTimed, questions.length, submitted]);

  const handleStartExam = () => {
    const pool =
      source === 'notes' && customNotes.length > 0
        ? customNotes
        : builtInTopics.map((t) => ({
            id: t.id,
            title: t.title,
            topic: t.subject,
            content: t.summary,
            isWeak: false,
          }));

    const generated = generateMockExam(pool, { count: 5 });
    setQuestions(generated);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(180);
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const missed = questions.filter((q) => answers[q.id] !== q.correctAnswer);
    missed.forEach((m) => {
      onSaveMistakeToWeakBank({
        title: m.correctAnswer,
        topic: m.topic,
        content: m.explanation,
        isWeak: true,
      });
    });
  };

  const score = questions.reduce(
    (acc, q) => (answers[q.id] === q.correctAnswer ? acc + 1 : acc),
    0
  );
  const mistakes = questions.filter((q) => answers[q.id] !== q.correctAnswer);
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      {/* Setup */}
      <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-violet-400" />
            Custom Mock Exam
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Missed questions are automatically saved to your Weak Topics tab.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-zinc-200"
          >
            <option value="builtin">Built-in Subjects</option>
            <option value="notes" disabled={customNotes.length === 0}>
              Custom Notes ({customNotes.length})
            </option>
          </select>

          <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isTimed}
              onChange={(e) => setIsTimed(e.target.checked)}
              className="rounded border-zinc-600 bg-zinc-900 text-violet-500"
            />
            Timed (3m)
          </label>

          <button
            type="button"
            onClick={handleStartExam}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
          >
            {questions.length > 0 ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {questions.length > 0 ? 'New Exam' : 'Start Exam'}
          </button>
        </div>
      </div>

      {questions.length > 0 && isTimed && !submitted && (
        <div className="flex items-center justify-end gap-1.5 text-xs font-mono text-amber-300">
          <Clock className="w-4 h-4" />
          Time Remaining: {mins}:{secs}
        </div>
      )}

      {questions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-10 text-center">
          <p className="text-sm text-zinc-300">Click <strong>Start Exam</strong> to generate an offline quiz.</p>
        </div>
      ) : (
        <>
          {submitted && (
            <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-400">Score</p>
                <h2 className="text-2xl font-bold text-zinc-100">
                  {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
                </h2>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" /> {score} Correct
                </span>
                <span className="inline-flex items-center gap-1 text-red-300">
                  <XCircle className="w-4 h-4" /> {mistakes.length} Saved to Weak Topics
                </span>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {questions.map((q, idx) => (
              <div key={q.id} className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-5 space-y-3">
                <span className="text-xs font-semibold text-violet-400">
                  Question {idx + 1} · {q.topic}
                </span>
                <p className="text-sm font-medium text-zinc-100">{q.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.choices.map((choice) => {
                    const selected = answers[q.id] === choice;
                    let style = 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-600';
                    if (submitted) {
                      if (choice === q.correctAnswer) {
                        style = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200';
                      } else if (selected) {
                        style = 'bg-red-500/15 border-red-500/50 text-red-200';
                      }
                    } else if (selected) {
                      style = 'bg-violet-600/20 border-violet-500 text-violet-200';
                    }

                    return (
                      <button
                        key={choice}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((p) => ({ ...p, [q.id]: choice }))}
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium cursor-pointer ${style}`}
                      >
                        {choice}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {!submitted && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={Object.keys(answers).length === 0}
                className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
              >
                Submit Exam
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
