import React, { useState } from 'react';
import {
  GraduationCap,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { generateMockExam } from '../utils/examGenerator';

export default function MockExamView({ notes, onLoadSamples }) {
  const [weakOnly, setWeakOnly] = useState(false);
  const [questionCount, setQuestionCount] = useState(5);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 max-w-md mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4">
          <GraduationCap className="w-7 h-7 text-violet-400" />
        </div>
        <h2 className="text-lg font-semibold text-zinc-100">Mock Exam Generator</h2>
        <p className="text-sm text-zinc-400 mt-2">
          Add notes to your Knowledge Memory Bank to generate offline mock exams with instant scoring and a mistake review list.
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

  const weakCount = notes.filter((n) => n.isWeak).length;

  const handleStartExam = () => {
    const generated = generateMockExam(notes, {
      weakOnly,
      count: questionCount,
    });
    setQuestions(generated);
    setAnswers({});
    setSubmitted(false);
  };

  const handleSelectAnswer = (qId, choice) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: choice }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const score = questions.reduce(
    (acc, q) => (answers[q.id] === q.correctAnswer ? acc + 1 : acc),
    0
  );
  const mistakes = questions.filter((q) => answers[q.id] !== q.correctAnswer);
  const percentage = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      {/* Setup / Header Card */}
      <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-violet-400" />
            Mock Exam Generator
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Offline exam generated directly from your Knowledge Memory Bank
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={weakOnly}
              onChange={(e) => setWeakOnly(e.target.checked)}
              disabled={weakCount === 0}
              className="rounded border-zinc-600 bg-zinc-900 text-amber-500"
            />
            Weak topics only ({weakCount})
          </label>

          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-zinc-200 focus:outline-none focus:border-violet-500"
          >
            <option value={3}>3 Questions</option>
            <option value={5}>5 Questions</option>
            <option value={10}>10 Questions</option>
          </select>

          <button
            type="button"
            onClick={handleStartExam}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {questions.length > 0 ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {questions.length > 0 ? 'Regenerate Exam' : 'Start Mock Exam'}
          </button>
        </div>
      </div>

      {/* Empty Exam State */}
      {questions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-10 text-center space-y-2">
          <p className="text-sm text-zinc-300">Ready when you are.</p>
          <p className="text-xs text-zinc-500">
            Click <strong>Start Mock Exam</strong> above to generate questions from your saved notes.
          </p>
        </div>
      ) : (
        <>
          {/* Score Summary */}
          {submitted && (
            <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-400">Exam Result</p>
                <h2 className="text-2xl font-bold text-zinc-100 mt-1">
                  {score} / {questions.length} ({percentage}%)
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  {score} Correct
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 text-red-300 text-xs font-medium">
                  <XCircle className="w-4 h-4" />
                  {mistakes.length} Mistakes
                </span>
              </div>
            </div>
          )}

          {/* Questions List */}
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const userChoice = answers[q.id];
              const isCorrect = userChoice === q.correctAnswer;

              return (
                <div
                  key={q.id}
                  className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-semibold text-violet-400">
                      Question {idx + 1} · {q.topic}
                    </span>
                    {q.isWeak && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 text-[10px] font-semibold">
                        <AlertTriangle className="w-3 h-3" />
                        WEAK TOPIC
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-medium text-zinc-100 leading-relaxed">
                    {q.question}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.choices.map((choice) => {
                      const selected = userChoice === choice;
                      let style =
                        'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-600';

                      if (submitted) {
                        if (choice === q.correctAnswer) {
                          style = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200';
                        } else if (selected && !isCorrect) {
                          style = 'bg-red-500/15 border-red-500/50 text-red-200';
                        }
                      } else if (selected) {
                        style = 'bg-violet-600/20 border-violet-500 text-violet-200';
                      }

                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => handleSelectAnswer(q.id, choice)}
                          disabled={submitted}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${style}`}
                        >
                          {choice}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Submit Button */}
          {!submitted && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={Object.keys(answers).length === 0}
                className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Submit Exam
              </button>
            </div>
          )}

          {/* Mistake Review List */}
          {submitted && mistakes.length > 0 && (
            <div className="rounded-2xl bg-red-950/15 border border-red-500/30 p-6 space-y-4">
              <h3 className="text-base font-bold text-red-200 flex items-center gap-2">
                <XCircle className="w-5 h-5 text-red-400" />
                Mistake Review List ({mistakes.length})
              </h3>
              <div className="space-y-3">
                {mistakes.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-1.5"
                  >
                    <p className="text-xs font-semibold text-zinc-200">{m.question}</p>
                    <p className="text-xs text-red-300">
                      Your answer: {answers[m.id] || 'Not answered'}
                    </p>
                    <p className="text-xs text-emerald-300">
                      Correct answer: <strong>{m.correctAnswer}</strong>
                    </p>
                    <p className="text-xs text-zinc-400 pt-1">{m.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
