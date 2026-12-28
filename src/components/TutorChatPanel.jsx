import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Trash2 } from 'lucide-react';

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
        if (trimmed === '---') {
          return <hr key={i} className="border-zinc-800/80 my-2" />;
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
  activeTopic,
  onSendMessage,
  onClearChat,
}) {
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const quickPrompts = [
    'Explain like a fresher',
    'Worked example',
    'Key formulas',
  ];

  const lastAssistantIdx = messages.reduce(
    (acc, m, idx) => (m.role === 'assistant' ? idx : acc),
    -1
  );

  return (
    <div className="flex flex-col h-full bg-zinc-950">
      {/* Calm Workspace Sub-header */}
      <div className="px-6 py-2.5 border-b border-zinc-800/60 bg-zinc-950 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-violet-500/15 border border-violet-500/25 flex items-center justify-center shrink-0">
            <Bot className="w-3.5 h-3.5 text-violet-300" />
          </div>
          <div className="flex items-center gap-2 min-w-0 text-xs">
            <span className="font-semibold text-zinc-100 truncate">
              {activeTopic ? activeTopic.title : 'Study Tutor'}
            </span>
            {activeTopic?.subject && (
              <span className="px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-400 truncate">
                {activeTopic.subject}
              </span>
            )}
          </div>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={onClearChat}
            title="Clear chat history"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 max-w-4xl w-full mx-auto">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          const showChips =
            !isUser &&
            idx === lastAssistantIdx &&
            msg.suggestions &&
            msg.suggestions.length > 0;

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
                    ? 'bg-violet-600/90 text-white shadow-sm'
                    : 'bg-zinc-900/40 border border-zinc-800/60 text-zinc-200'
                }`}
              >
                {isUser ? (
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                ) : (
                  <MarkdownMessage text={msg.text} />
                )}

                {showChips && (
                  <div className="flex flex-wrap gap-1.5 mt-3 pt-2.5 border-t border-zinc-800/50">
                    {msg.suggestions.slice(0, 3).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onSendMessage(s)}
                        className="px-2.5 py-1 rounded-full bg-zinc-950/80 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-violet-300 transition-colors cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-7 h-7 rounded-full bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-3.5 h-3.5 text-zinc-300" />
                </div>
              )}
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* Quick Prompts + Input */}
      <div className="px-4 sm:px-6 py-3.5 border-t border-zinc-800/60 bg-zinc-950/90">
        <div className="max-w-4xl mx-auto space-y-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => onSendMessage(prompt)}
                className="px-2.5 py-1 rounded-full bg-zinc-900/70 hover:bg-zinc-800 border border-zinc-800/80 text-[11px] text-zinc-400 hover:text-zinc-200 whitespace-nowrap transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask about ${activeTopic?.title || 'your notes'}...`}
              className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-900/70 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500/70"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Ask
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
