import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  FileText,
  Dumbbell,
  GraduationCap,
  PanelLeft,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import KnowledgeBank from './components/KnowledgeBank';
import ConceptGuideView from './components/ConceptGuideView';
import CheatSheetView from './components/CheatSheetView';
import PracticeDrillsView from './components/PracticeDrillsView';
import MockExamView from './components/MockExamView';
import {
  loadNotes,
  saveNotes,
  exportNotesAsJSON,
  SAMPLE_NOTES,
} from './utils/storage';

const LEARNING_MODES = [
  { id: 'concept', label: 'Concept Guide', icon: BookOpen },
  { id: 'cheatsheet', label: 'Cheat Sheet', icon: FileText },
  { id: 'drills', label: 'Practice Drills', icon: Dumbbell },
  { id: 'exam', label: 'Mock Exam', icon: GraduationCap },
];

export default function App() {
  const [notes, setNotes] = useState(() => loadNotes());
  const [activeMode, setActiveMode] = useState('concept');
  const [selectedNoteId, setSelectedNoteId] = useState(() => {
    const initial = loadNotes();
    return initial.length > 0 ? initial[0].id : null;
  });
  const [isBankOpen, setIsBankOpen] = useState(true);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  const handleAddNote = ({ title, topic, content, isWeak }) => {
    const newNote = {
      id: `note-${Date.now()}`,
      title,
      topic,
      content,
      isWeak: Boolean(isWeak),
      createdAt: new Date().toISOString(),
    };
    setNotes((prev) => [newNote, ...prev]);
    setSelectedNoteId(newNote.id);
  };

  const handleToggleWeak = (id) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isWeak: !n.isWeak } : n))
    );
  };

  const handleSetWeak = (id, isWeak) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isWeak } : n))
    );
  };

  const handleDeleteNote = (id) => {
    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== id);
      if (selectedNoteId === id) {
        setSelectedNoteId(next.length > 0 ? next[0].id : null);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    setNotes([]);
    setSelectedNoteId(null);
  };

  const handleLoadSamples = () => {
    setNotes(SAMPLE_NOTES);
    setSelectedNoteId(SAMPLE_NOTES[0].id);
  };

  const selectedNote = notes.find((n) => n.id === selectedNoteId) || notes[0] || null;

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 border-b border-zinc-800 bg-zinc-950/90 px-4 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsBankOpen((v) => !v)}
            title="Toggle Knowledge Memory Bank"
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-colors cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm tracking-tight text-zinc-100">
              Study-Lens Pro
            </span>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-medium">
            <ShieldCheck className="w-3 h-3" />
            Offline-First Local
          </span>
        </div>

        {/* 4 Learning Modes */}
        <nav className="flex items-center gap-1 bg-zinc-900/80 p-1 rounded-xl border border-zinc-800 overflow-x-auto">
          {LEARNING_MODES.map((mode) => {
            const Icon = mode.icon;
            const active = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setActiveMode(mode.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {mode.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {isBankOpen && (
          <KnowledgeBank
            notes={notes}
            selectedNoteId={selectedNoteId}
            onSelectNote={setSelectedNoteId}
            onAddNote={handleAddNote}
            onToggleWeak={handleToggleWeak}
            onDeleteNote={handleDeleteNote}
            onClearAll={handleClearAll}
            onExportJSON={() => exportNotesAsJSON(notes)}
            onLoadSamples={handleLoadSamples}
          />
        )}

        <main className="flex-1 overflow-y-auto bg-zinc-950">
          {activeMode === 'concept' && (
            <ConceptGuideView
              notes={notes}
              selectedNote={selectedNote}
              onSelectNote={setSelectedNoteId}
              onToggleWeak={handleToggleWeak}
              onLoadSamples={handleLoadSamples}
            />
          )}
          {activeMode === 'cheatsheet' && (
            <CheatSheetView notes={notes} onLoadSamples={handleLoadSamples} />
          )}
          {activeMode === 'drills' && (
            <PracticeDrillsView
              notes={notes}
              onSetWeak={handleSetWeak}
              onLoadSamples={handleLoadSamples}
            />
          )}
          {activeMode === 'exam' && (
            <MockExamView notes={notes} onLoadSamples={handleLoadSamples} />
          )}
        </main>
      </div>
    </div>
  );
}