import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  User,
  Paperclip,
  BookOpen,
  Dumbbell,
  GraduationCap,
  Trash2,
  MessageSquare,
  FileText,
  ChevronDown,
  Copy,
  Check,
} from 'lucide-react';
import { getNextWelcomeMessage } from '../utils/welcomeMessages';

const MODE_OPTIONS = [
  { id: 'tutor', label: 'Tutor', icon: MessageSquare },
  { id: 'concept', label: 'Concept Guide', icon: BookOpen },
  { id: 'drills', label: 'Practice Drills', icon: Dumbbell },
  { id: 'cheatsheet', label: 'Cheat Sheet', icon: FileText },
  { id: 'exam', label: 'Mock Exam', icon: GraduationCap },
];

function formatFormulaText(raw) {
  let out = raw || '';
  // Unwrap \text{...}, \mathrm{...}, \textbf{...}
  out = out.replace(/\\(?:text|mathrm|textbf)\{([^{}]*)\}/g, '$1');
  // Convert \frac{a}{b} -> a / b (run twice for simple nested text)
  out = out.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1) / ($2)');
  out = out.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1) / ($2)');
  // Common math commands
  out = out
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\cdot/g, '·')
    .replace(/\\approx/g, '≈')
    .replace(/\\neq/g, '≠')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
  // Strip wrapping $$...$$ and $...$ math delimiters
  out = out.replace(/\$\$([^$]+)\$\$/g, '$1');
  out = out.replace(/\$([^$]+)\$/g, '$1');
  return out;
}

function renderInlineMarkdown(text) {
  const cleaned = formatFormulaText(text);
  const parts = cleaned.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-zinc-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-zinc-800/90 text-violet-200 font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-zinc-300">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

function MarkdownMessage({ text }) {
  const lines = formatFormulaText(text || '').split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed === '---') return <hr key={i} className="border-zinc-800/80 my-2" />;
        if (trimmed.startsWith('#### ')) {
          return (
            <h4 key={i} className="text-xs font-semibold uppercase tracking-wide text-violet-300 pt-2">
              {renderInlineMarkdown(trimmed.slice(5))}
            </h4>
          );
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={i} className="text-sm font-semibold text-zinc-100 pt-2.5">
              {renderInlineMarkdown(trimmed.slice(4))}
            </h3>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={i} className="text-base font-bold text-zinc-100 pt-3">
              {renderInlineMarkdown(trimmed.slice(3))}
            </h2>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h1 key={i} className="text-lg font-bold text-zinc-100 pt-3">
              {renderInlineMarkdown(trimmed.slice(2))}
            </h1>
          );
        }
        if (trimmed.startsWith('> ')) {
          return (
            <blockquote
              key={i}
              className="border-l-2 border-violet-500/60 pl-3 text-zinc-300 italic"
            >
              {renderInlineMarkdown(trimmed.slice(2))}
            </blockquote>
          );
        }
        if (/^([•\-*])\s+/.test(trimmed)) {
          const content = trimmed.replace(/^([•\-*])\s+/, '');
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-violet-400 mt-1 text-[10px]">●</span>
              <span>{renderInlineMarkdown(content)}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

export default function TutorChatPanel({
  messages,
  activeMode,
  onSelectMode,
  onSendMessage,
  onClearChat,
  onUploadNoteFile,
  isLight = false,
  aiMode = 'offline',
  isOfflineReady = false,
  isFastLimitReached = false,
  isFastLimitBlocked = false,
  isGuest = true,
  onDownloadOffline,
  onSwitchFast,
  onSwitchOffline,
  onOpenSettings,
  quotaLabel = '',
}) {
  const [input, setInput] = useState('');
  const [isModeMenuOpen, setIsModeMenuOpen] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState(null);
  const [welcome] = useState(() => getNextWelcomeMessage());
  const endRef = useRef(null);
  const fileInputRef = useRef(null);
  const menuRef = useRef(null);

  const handleCopyMessage = async (id, text) => {
    try {
      await navigator.clipboard.writeText(formatFormulaText(text || ''));
      setCopiedMsgId(id);
      setTimeout(() => setCopiedMsgId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  const hasUserMessages = messages.some((m) => m.role === 'user');

  useEffect(() => {
    if (hasUserMessages) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, hasUserMessages]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsModeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onUploadNoteFile(file.name.replace(/\.(txt|md)$/i, ''), text);
    } finally {
      e.target.value = '';
    }
  };

  const currentModeObj = MODE_OPTIONS.find((m) => m.id === activeMode) || MODE_OPTIONS[0];
  const CurrentModeIcon = currentModeObj.icon;

  const promptBox = (
    <div className="w-full max-w-2xl mx-auto space-y-2.5">
      {aiMode === 'offline' && !isOfflineReady && (
        <div
          className={`px-3.5 py-2.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
            isLight
              ? 'bg-violet-50 border-violet-200 text-violet-900'
              : 'bg-violet-950/30 border-violet-500/30 text-violet-200'
          }`}
        >
          <span>You haven&apos;t downloaded the Offline AI engine yet.</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onDownloadOffline}
              className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-semibold cursor-pointer"
            >
              Download Offline Engine
            </button>
            <button
              type="button"
              disabled={isFastLimitBlocked}
              onClick={onSwitchFast}
              title={isFastLimitBlocked ? 'Hourly Fast Mode limit reached' : undefined}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                isFastLimitBlocked
                  ? 'opacity-40 cursor-not-allowed bg-zinc-800 text-zinc-400'
                  : isLight
                  ? 'bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-800 cursor-pointer'
                  : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 cursor-pointer'
              }`}
            >
              {isFastLimitBlocked
                ? 'Fast Mode Limit Reached'
                : 'Switch to Fast Mode (Online Mode)'}
            </button>
          </div>
        </div>
      )}

      {isFastLimitReached && (
        <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs flex flex-wrap items-center justify-between gap-2">
          <span>
            {isGuest
              ? 'Hourly Guest limit (20/hr) reached.'
              : 'Hourly Fast Mode (50/hr) limit reached.'}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {isGuest && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-zinc-100 text-zinc-900 text-[11px] font-semibold cursor-pointer"
              >
                Sign in with Google (50/hr)
              </button>
            )}
            <button
              type="button"
              onClick={isOfflineReady ? onSwitchOffline : onDownloadOffline}
              className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-semibold cursor-pointer"
            >
              {isOfflineReady ? 'Switch to Offline Mode (Privacy Mode)' : 'Download Offline Engine'}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-[11px] font-medium cursor-pointer"
            >
              Add BYOK Key
            </button>
          </div>
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl border shadow-lg focus-within:border-violet-500/60 transition-colors relative ${
          isLight
            ? 'bg-white border-zinc-300 shadow-zinc-200/60'
            : 'bg-zinc-900/80 border-zinc-800'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Attach .txt or .md notes"
          className={`p-2 rounded-xl transition-colors cursor-pointer ${
            isLight
              ? 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
          }`}
        >
          <Paperclip className="w-4 h-4" />
        </button>

        {/* Compact Mode Dropdown inside Prompt Box */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setIsModeMenuOpen((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
              isLight
                ? 'bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-800'
                : 'bg-zinc-800/80 hover:bg-zinc-800 border-zinc-700/70 text-zinc-200'
            }`}
          >
            <CurrentModeIcon className="w-3.5 h-3.5 text-violet-500" />
            <span className="hidden sm:inline">{currentModeObj.label}</span>
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          {isModeMenuOpen && (
            <div
              className={`absolute left-0 bottom-full mb-2 w-44 rounded-xl border shadow-xl py-1 z-50 ${
                isLight ? 'bg-white border-zinc-200' : 'bg-zinc-900 border-zinc-800'
              }`}
            >
              {MODE_OPTIONS.map((mode) => {
                const Icon = mode.icon;
                const active = mode.id === activeMode;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      onSelectMode(mode.id);
                      setIsModeMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                      active
                        ? isLight
                          ? 'bg-violet-50 text-violet-700 font-medium'
                          : 'bg-violet-600/20 text-violet-200 font-medium'
                        : isLight
                        ? 'text-zinc-700 hover:bg-zinc-100'
                        : 'text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-violet-500" />
                    {mode.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            activeMode === 'concept'
              ? 'Ask a topic for Concept Mode…'
              : activeMode === 'drills'
              ? 'Ask a topic to practice one sum at a time…'
              : activeMode === 'cheatsheet'
              ? 'Ask a topic for a Cheat Sheet…'
              : activeMode === 'exam'
              ? 'Ask a topic for a Mock Exam…'
              : 'Ask a topic, paste notes, or generate a mock exam...'
          }
          className={`flex-1 bg-transparent text-sm focus:outline-none py-1.5 px-1 ${
            isLight
              ? 'text-zinc-900 placeholder-zinc-500'
              : 'text-zinc-100 placeholder-zinc-500'
          }`}
        />

        <button
          type="submit"
          disabled={!input.trim() || isFastLimitReached}
          aria-label="Send message"
          className="p-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
      <p
        className={`text-center text-xs ${
          isLight ? 'text-zinc-500' : 'text-zinc-500'
        }`}
      >
        Study-Lens Pro is AI and can make mistakes. Double-check important formulas and facts.
      </p>
      <div className="text-center space-y-1">
        <p className="text-[11px] text-zinc-400">
          © 2027{' '}
          <span
            style={{
              fontWeight: 700,
              background: 'linear-gradient(90deg, #00f5ff, #38bdf8, #a855f7)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Pragadishwar
          </span>{' '}
          — Privacy-First AI Study Companion
        </p>
        <p className="text-[11px] text-zinc-500">
          More Projects:{' '}
          <a
            href="https://legal-lens-dun.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 hover:text-violet-400 underline underline-offset-2 transition-colors"
          >
            Legal-Lens Pro
          </a>
          {' · '}
          <a
            href="https://pragadish5207.github.io/zero-to-seo/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 hover:text-violet-400 underline underline-offset-2 transition-colors"
          >
            Zero to SEO
          </a>
          {' · '}
          <a
            href="https://github.com/pragadish5207"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 hover:text-violet-400 underline underline-offset-2 transition-colors"
          >
            GitHub
          </a>
        </p>
      </div>
    </div>
  );

  // Clean Gemini-style Center Hero when no active chat
  if (!hasUserMessages) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-4 sm:px-6 py-12">
        <div className="w-full max-w-2xl text-center space-y-6">
          <div className="space-y-2">
            <h1
              className={`text-3xl sm:text-4xl font-semibold tracking-tight bg-clip-text text-transparent ${
                isLight
                  ? 'bg-gradient-to-r from-zinc-900 via-indigo-700 to-violet-700'
                  : 'bg-gradient-to-r from-zinc-100 via-violet-200 to-sky-300'
              }`}
            >
              {welcome.headline}
            </h1>
            <p className={`text-xs sm:text-sm ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
              {welcome.subtitle}
            </p>
          </div>

          {promptBox}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Subtle Top Action Bar */}
      <div className="px-6 py-2 border-b border-zinc-800/60 flex items-center justify-between gap-2 text-xs">
        {quotaLabel ? (
          <span
            className={`px-2 py-0.5 rounded-full border text-[11px] font-medium ${
              isLight
                ? 'bg-zinc-100 border-zinc-300 text-zinc-700'
                : 'bg-zinc-900 border-zinc-800 text-zinc-300'
            }`}
          >
            {quotaLabel}
          </span>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onClearChat}
          className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          New Chat / Clear Topic
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5 max-w-3xl w-full mx-auto">
        {messages
          .filter((m) => m.role === 'user' || !m.id.startsWith('msg-welcome-'))
          .map((msg) => {
            const isUser = msg.role === 'user';
            const isCopied = copiedMsgId === msg.id;
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-full bg-violet-500/15 border border-violet-500/25 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5 text-violet-300" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-violet-600/90 text-white'
                      : msg.isError
                      ? 'bg-amber-950/30 border border-amber-500/30 text-amber-200'
                      : 'bg-zinc-900/40 border border-zinc-800/60 text-zinc-200'
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  ) : (
                    <>
                      <MarkdownMessage text={msg.text} />
                      <div className="mt-2.5 pt-2 border-t border-zinc-800/50 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-400 hover:text-zinc-200 cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                        {msg.isError && msg.retryPrompt && (
                          <button
                            type="button"
                            onClick={() => onSendMessage(msg.retryPrompt)}
                            className="px-2.5 py-0.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-[11px] font-medium cursor-pointer"
                          >
                            Retry
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {isUser && (
                  <div className="w-7 h-7 rounded-full bg-zinc-800 border border-zinc-700/60 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5 text-zinc-300" />
                  </div>
                )}
              </div>
            );
          })}
        <div ref={endRef} />
      </div>

      {/* Docked Floating Prompt Box */}
      <div className="px-4 sm:px-6 py-4 border-t border-zinc-800/60">{promptBox}</div>
    </div>
  );
}
