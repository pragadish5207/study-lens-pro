import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  User,
  Paperclip,
  BookOpen,
  Dumbbell,
  GraduationCap,
  BookMarked,
  Trash2,
  MessageSquare,
  FileText,
  ChevronDown,
} from 'lucide-react';
import { getNextWelcomeMessage } from '../utils/welcomeMessages';

const MODE_OPTIONS = [
  { id: 'tutor', label: 'Tutor', icon: MessageSquare },
  { id: 'concept', label: 'Concept Guide', icon: BookOpen },
  { id: 'drills', label: 'Practice Drills', icon: Dumbbell },
  { id: 'cheatsheet', label: 'Cheat Sheet', icon: FileText },
  { id: 'exam', label: 'Mock Exam', icon: GraduationCap },
];

function renderInlineMarkdown(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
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
  const lines = (text || '').split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed === '---') return <hr key={i} className="border-zinc-800/80 my-2" />;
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
  onOpenMemoryBank,
}) {
  const [input, setInput] = useState('');
  const [isModeMenuOpen, setIsModeMenuOpen] = useState(false);
  const [welcome] = useState(() => getNextWelcomeMessage());
  const endRef = useRef(null);
  const fileInputRef = useRef(null);
  const menuRef = useRef(null);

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

  const starterChips = [
    { label: 'Concept Guide', icon: BookOpen, action: () => onSelectMode('concept') },
    { label: 'Practice Drill', icon: Dumbbell, action: () => onSelectMode('drills') },
    { label: 'Mock Exam', icon: GraduationCap, action: () => onSelectMode('exam') },
    { label: 'Memory Bank', icon: BookMarked, action: () => onOpenMemoryBank() },
  ];

  const promptBox = (
    <div className="w-full max-w-2xl mx-auto space-y-3">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-lg focus-within:border-violet-500/60 transition-colors relative"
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
          className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        {/* Compact Mode Dropdown inside Prompt Box */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setIsModeMenuOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/70 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
          >
            <CurrentModeIcon className="w-3.5 h-3.5 text-violet-400" />
            <span className="hidden sm:inline">{currentModeObj.label}</span>
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          {isModeMenuOpen && (
            <div className="absolute left-0 bottom-full mb-2 w-44 rounded-xl bg-zinc-900 border border-zinc-800 shadow-xl py-1 z-50">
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
                        ? 'bg-violet-600/20 text-violet-200 font-medium'
                        : 'text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-violet-400" />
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
          placeholder="Ask a topic, paste notes, or generate a mock exam..."
          className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none py-1.5 px-1"
        />

        <button
          type="submit"
          disabled={!input.trim()}
          aria-label="Send message"
          className="p-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {starterChips.map((chip) => {
          const Icon = chip.icon;
          return (
            <button
              key={chip.label}
              type="button"
              onClick={chip.action}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900/70 hover:bg-zinc-800 border border-zinc-800/80 text-xs text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <Icon className="w-3.5 h-3.5 text-violet-400" />
              {chip.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  // Clean Gemini-style Center Hero when no active chat
  if (!hasUserMessages) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-4 sm:px-6 py-12">
        <div className="w-full max-w-2xl text-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight bg-gradient-to-r from-zinc-100 via-violet-200 to-sky-300 bg-clip-text text-transparent">
              {welcome.headline}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400">{welcome.subtitle}</p>
          </div>

          {promptBox}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Subtle Top Action Bar */}
      <div className="px-6 py-2 border-b border-zinc-800/60 flex items-center justify-end text-xs">
        <button
          type="button"
          onClick={onClearChat}
          className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-200 cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          New Chat
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5 max-w-3xl w-full mx-auto">
        {messages
          .filter((m) => m.role === 'user' || !m.id.startsWith('msg-welcome-'))
          .map((msg) => {
            const isUser = msg.role === 'user';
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
                      : 'bg-zinc-900/40 border border-zinc-800/60 text-zinc-200'
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  ) : (
                    <MarkdownMessage text={msg.text} />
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
