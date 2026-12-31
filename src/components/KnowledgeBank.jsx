import React, { useState, useMemo, useRef } from 'react';
import {
  BookMarked,
  Plus,
  Search,
  AlertTriangle,
  Download,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

export default function KnowledgeBank({
  notes,
  onAddNote,
  onToggleWeak,
  onDeleteNote,
  onClearAll,
  onExportJSON,
  isLight = false,
}) {
  const [activeTab, setActiveTab] = useState('notes'); // 'notes' | 'weak'
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [content, setContent] = useState('');
  const [isWeak, setIsWeak] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef(null);

  const weakNotes = useMemo(() => notes.filter((n) => n.isWeak), [notes]);

  const filteredNotes = useMemo(() => {
    const base = activeTab === 'weak' ? weakNotes : notes;
    if (!searchQuery.trim()) return base;
    const q = searchQuery.toLowerCase();
    return base.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        (n.topic || '').toLowerCase().includes(q)
    );
  }, [notes, weakNotes, activeTab, searchQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onAddNote({
      title: title.trim(),
      topic: topic.trim() || 'Study Note',
      content: content.trim(),
      isWeak,
    });
    setTitle('');
    setTopic('');
    setContent('');
    setIsWeak(false);
    setIsAdding(false);
    setActiveTab('notes');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const cleanTitle = file.name.replace(/\.(txt|md)$/i, '');
      onAddNote({
        title: cleanTitle,
        topic: 'Uploaded File',
        content: text.slice(0, 4000),
        isWeak: false,
      });
      setActiveTab('notes');
    } catch {
      // Ignore file read errors
    } finally {
      e.target.value = '';
    }
  };

  return (
    <aside
      className={`flex flex-col h-full border-r w-72 sm:w-80 shrink-0 transition-colors ${
        isLight
          ? 'bg-zinc-50 border-zinc-200 text-zinc-900'
          : 'bg-zinc-950/95 border-zinc-800/60 text-zinc-100'
      }`}
    >
      {/* Header */}
      <div
        className={`px-4 py-3.5 border-b flex items-center justify-between gap-2 ${
          isLight ? 'border-zinc-200' : 'border-zinc-800/60'
        }`}
      >
        <div className="flex items-center gap-2">
          <BookMarked className="w-4 h-4 text-violet-500" />
          <div>
            <h2 className={`text-sm font-semibold ${isLight ? 'text-zinc-900' : 'text-zinc-100'}`}>
              Knowledge Bank
            </h2>
            <p className={`text-[11px] ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
              {notes.length} {notes.length === 1 ? 'note' : 'notes'} · {weakNotes.length} weak
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Upload .txt or .md note"
            className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsAdding((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium transition-colors cursor-pointer"
          >
            {isAdding ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {isAdding ? 'Close' : 'Paste'}
          </button>
        </div>
      </div>

      {/* Add Note Form */}
      {isAdding && (
        <form onSubmit={handleSubmit} className="p-4 border-b border-zinc-800/60 bg-zinc-900/40 space-y-2.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            required
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
          />
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Subject / Topic tag (optional)..."
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste your study notes here..."
            rows={3}
            required
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
          />
          <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isWeak}
              onChange={(e) => setIsWeak(e.target.checked)}
              className="rounded border-zinc-600 bg-zinc-900 text-amber-500"
            />
            Tag as Weak Topic
          </label>
          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
          >
            Save Note Offline
          </button>
        </form>
      )}

      {/* Tabs */}
      <div className="p-2 border-b border-zinc-800/60 grid grid-cols-2 gap-1 bg-zinc-950/40">
        <button
          type="button"
          onClick={() => setActiveTab('notes')}
          className={`py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
            activeTab === 'notes' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Notes ({notes.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('weak')}
          className={`py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer ${
            activeTab === 'weak'
              ? 'bg-amber-500/20 text-amber-300'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <AlertTriangle className="w-3 h-3" />
          Weak ({weakNotes.length})
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {notes.length > 0 && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved notes..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
            />
          </div>
        )}

        {filteredNotes.length === 0 ? (
          <div className="text-center py-10 px-4 space-y-2">
            <BookMarked className="w-7 h-7 text-zinc-700 mx-auto" />
            <p className="text-xs text-zinc-400 leading-relaxed">
              {activeTab === 'weak'
                ? 'No weak topics yet. Missed exam questions or flagged notes appear here.'
                : 'No notes yet — paste or upload your study material to begin.'}
            </p>
          </div>
        ) : (
          filteredNotes.map((note) => (
            <div
              key={note.id}
              className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/80 space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-xs font-semibold text-zinc-100 truncate">{note.title}</h4>
                  <span className="text-[10px] text-violet-300">{note.topic}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleWeak(note.id)}
                    className={`p-1 rounded cursor-pointer ${
                      note.isWeak ? 'text-amber-400' : 'text-zinc-500 hover:text-amber-400'
                    }`}
                    title="Toggle Weak Topic"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    className="p-1 rounded text-zinc-500 hover:text-red-400 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-zinc-400 line-clamp-2">{note.content}</p>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      {notes.length > 0 && (
        <div className="p-3 border-t border-zinc-800/60 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExportJSON}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
          {confirmClear ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="px-2 py-1 rounded bg-red-600 text-white text-xs cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2 py-1 rounded bg-zinc-800 text-zinc-300 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="text-xs text-zinc-400 hover:text-red-400 cursor-pointer"
            >
              Clear Notes
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
