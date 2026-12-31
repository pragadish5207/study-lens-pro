import React from 'react';
import {
  MessageSquarePlus,
  MessageSquare,
  Trash2,
  BookMarked,
  Settings,
  User,
} from 'lucide-react';

export default function ChatSidebar({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  notesCount,
  weakCount,
  onOpenMemoryBank,
  displayName,
  onOpenSettings,
  isLight = false,
}) {
  return (
    <aside
      className={`flex flex-col h-full border-r w-64 sm:w-72 shrink-0 transition-colors ${
        isLight
          ? 'bg-zinc-50 border-zinc-200 text-zinc-900'
          : 'bg-zinc-950/95 border-zinc-800/60 text-zinc-100'
      }`}
    >
      {/* Top: New Chat */}
      <div className="p-3">
        <button
          type="button"
          onClick={onNewChat}
          className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
            isLight
              ? 'bg-white hover:bg-zinc-100 border-zinc-200 text-zinc-800 shadow-xs'
              : 'bg-zinc-900/80 hover:bg-zinc-800 border-zinc-800 text-zinc-100'
          }`}
        >
          <MessageSquarePlus className="w-4 h-4 text-violet-500" />
          New chat
        </button>
      </div>

      {/* Middle: Recent Sessions */}
      <div className="flex-1 overflow-y-auto px-3 py-1 space-y-1">
        <p
          className={`px-2 py-1 text-[11px] font-semibold uppercase tracking-wider ${
            isLight ? 'text-zinc-500' : 'text-zinc-500'
          }`}
        >
          Recent
        </p>

        {sessions.length === 0 ? (
          <p className="px-2 py-4 text-xs text-zinc-500">
            No recent chats yet. Start a conversation!
          </p>
        ) : (
          sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            return (
              <div
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs cursor-pointer transition-colors ${
                  isActive
                    ? isLight
                      ? 'bg-violet-50 text-violet-800 font-medium'
                      : 'bg-zinc-800/90 text-zinc-100 font-medium'
                    : isLight
                    ? 'text-zinc-700 hover:bg-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-70" />
                  <span className="truncate">{session.title || 'New Study Session'}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  title="Delete chat"
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-red-400 transition-opacity cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Pinned: Memory Bank + Settings */}
      <div
        className={`p-3 border-t space-y-1.5 ${
          isLight ? 'border-zinc-200' : 'border-zinc-800/60'
        }`}
      >
        <button
          type="button"
          onClick={onOpenMemoryBank}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            isLight
              ? 'hover:bg-zinc-200/70 text-zinc-800'
              : 'hover:bg-zinc-900 text-zinc-200'
          }`}
        >
          <span className="flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-violet-500" />
            Memory Bank
          </span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded-full ${
              isLight ? 'bg-zinc-200 text-zinc-700' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {notesCount}
            {weakCount > 0 ? ` · ${weakCount}w` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            isLight
              ? 'hover:bg-zinc-200/70 text-zinc-800'
              : 'hover:bg-zinc-900 text-zinc-200'
          }`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                isLight ? 'bg-violet-100 text-violet-700' : 'bg-violet-500/20 text-violet-300'
              }`}
            >
              <User className="w-3 h-3" />
            </span>
            <span className="truncate">{displayName || 'Student'}</span>
          </span>
          <Settings className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
        </button>
      </div>
    </aside>
  );
}
