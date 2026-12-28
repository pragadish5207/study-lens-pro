import React, { useState, useMemo } from 'react';
import {
  BookMarked,
  Plus,
  Search,
  AlertTriangle,
  Download,
  Trash2,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';

export default function KnowledgeBank({
  notes,
  selectedNoteId,
  onSelectNote,
  onAddNote,
  onToggleWeak,
  onDeleteNote,
  onClearAll,
  onExportJSON,
  onLoadSamples,
}) {
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [content, setContent] = useState('');
  const [isWeak, setIsWeak] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'weak'
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const topics = useMemo(() => {
    const set = new Set(notes.map((n) => n.topic || 'General'));
    return ['all', ...Array.from(set)];
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      if (filterMode === 'weak' && !note.isWeak) return false;
      if (selectedTopic !== 'all' && (note.topic || 'General') !== selectedTopic) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          note.title.toLowerCase().includes(q) ||
          note.content.toLowerCase().includes(q) ||
          (note.topic || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [notes, filterMode, selectedTopic, searchQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onAddNote({
      title: title.trim(),
      topic: topic.trim() || 'General',
      content: content.trim(),
      isWeak,
    });
    setTitle('');
    setTopic('');
    setContent('');
    setIsWeak(false);
    setIsAdding(false);
  };

  const weakCount = notes.filter((n) => n.isWeak).length;

  return (
    <aside className="flex flex-col h-full bg-zinc-900/70 border-r border-zinc-800 w-full md:w-80 lg:w-96 shrink-0">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookMarked className="w-5 h-5 text-violet-400" />
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Knowledge Memory Bank</h2>
            <p className="text-xs text-zinc-400">
              {notes.length} {notes.length === 1 ? 'note' : 'notes'} · {weakCount} weak
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsAdding((v) => !v)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium transition-colors cursor-pointer"
        >
          {isAdding ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {isAdding ? 'Cancel' : 'Add Note'}
        </button>
      </div>

      {/* Add Note Form */}
      {isAdding && (
        <form onSubmit={handleSubmit} className="p-4 border-b border-zinc-800 bg-zinc-950/60 space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Concept / Note title..."
            required
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
          />
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic tag (e.g., Biology, Algorithms)..."
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your study note or definition..."
            rows={3}
            required
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
          />
          <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isWeak}
              onChange={(e) => setIsWeak(e.target.checked)}
              className="rounded border-zinc-600 bg-zinc-900 text-amber-500 focus:ring-amber-500"
            />
            Tag as weak topic (needs extra review)
          </label>
          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Save to Memory Bank
          </button>
        </form>
      )}

      {/* Search & Filters */}
      <div className="p-3 border-b border-zinc-800 space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes or topics..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              filterMode === 'all'
                ? 'bg-zinc-800 text-zinc-100'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            All ({notes.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('weak')}
            className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-1 ${
              filterMode === 'weak'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            Weak ({weakCount})
          </button>
        </div>

        {topics.length > 2 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <Tag className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
            {topics.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedTopic(t)}
                className={`px-2 py-0.5 rounded-full text-[11px] whitespace-nowrap transition-colors cursor-pointer ${
                  selectedTopic === t
                    ? 'bg-violet-600/30 text-violet-300 border border-violet-500/40'
                    : 'bg-zinc-800/70 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {t === 'all' ? 'All Topics' : t}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {notes.length === 0 ? (
          <div className="text-center py-10 px-4 space-y-3">
            <BookMarked className="w-8 h-8 text-zinc-600 mx-auto" />
            <p className="text-xs text-zinc-400">
              Your Knowledge Memory Bank is empty. Add your first study note or load sample notes to explore.
            </p>
            <button
              type="button"
              onClick={onLoadSamples}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              Load Sample Notes
            </button>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="text-center py-8 px-4">
            <p className="text-xs text-zinc-500">No notes match your current filter.</p>
          </div>
        ) : (
          filteredNotes.map((note) => {
            const isSelected = note.id === selectedNoteId;
            return (
              <div
                key={note.id}
                onClick={() => onSelectNote(note.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer group ${
                  isSelected
                    ? 'bg-violet-950/30 border-violet-500/50'
                    : 'bg-zinc-950/50 border-zinc-800/80 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-zinc-100 truncate">
                      {note.title}
                    </h3>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-zinc-800 text-[10px] font-medium text-zinc-300">
                      {note.topic || 'General'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      title={note.isWeak ? 'Unmark weak topic' : 'Tag as weak topic'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWeak(note.id);
                      }}
                      className={`p-1 rounded-md transition-colors cursor-pointer ${
                        note.isWeak
                          ? 'text-amber-400 bg-amber-500/15 hover:bg-amber-500/25'
                          : 'text-zinc-500 hover:text-amber-400 hover:bg-zinc-800'
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Delete note"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNote(note.id);
                      }}
                      className="p-1 rounded-md text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-xs text-zinc-400 line-clamp-2">{note.content}</p>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Actions */}
      {notes.length > 0 && (
        <div className="p-3 border-t border-zinc-800 flex items-center justify-between gap-2 bg-zinc-950/40">
          <button
            type="button"
            onClick={onExportJSON}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>

          {confirmClear ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 text-xs font-medium transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
