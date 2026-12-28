import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  FileText,
  Dumbbell,
  GraduationCap,
  PanelLeft,
  ShieldCheck,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import KnowledgeBank from './components/KnowledgeBank';
import TutorChatPanel from './components/TutorChatPanel';
import ConceptGuideView from './components/ConceptGuideView';
import CheatSheetView from './components/CheatSheetView';
import PracticeDrillsView from './components/PracticeDrillsView';
import MockExamView from './components/MockExamView';
import { SUBJECT_PACKS, ALL_BUILT_IN_TOPICS } from './data/subjectPacks';
import { generateTutorReply } from './utils/tutorEngine';
import {
  loadNotes,
  saveNotes,
  loadChatHistory,
  saveChatHistory,
  loadProgress,
  saveProgress,
  exportNotesAsJSON,
} from './utils/storage';

const MODES = [
  { id: 'tutor', label: 'Smart Tutor', icon: MessageSquare },
  { id: 'concept', label: 'Concept Guide', icon: BookOpen },
  { id: 'drills', label: 'Practice Drills', icon: Dumbbell },
  { id: 'cheatsheet', label: 'Cheat Sheet', icon: FileText },
  { id: 'exam', label: 'Mock Exam', icon: GraduationCap },
];

function createWelcomeMessage(topic) {
  return {
    id: `msg-welcome-${Date.now()}`,
    role: 'assistant',
    text: `Welcome to **Study-Lens Pro** (100% Offline & Privacy-First)!\n\nWe are currently looking at **${topic.title}** (${topic.subject}). Ask me to explain it like you're a fresher, show a worked example, or switch to any of the 4 study modes above.`,
    suggestions: [
      'Explain this like I am a fresher',
      'Show a worked example',
      'Give me key formulas',
    ],
  };
}

export default function App() {
  const [notes, setNotes] = useState(() => loadNotes());
  const [progress, setProgress] = useState(() => loadProgress());
  const [activeTopicId, setActiveTopicId] = useState(ALL_BUILT_IN_TOPICS[0].id);
  const [activeMode, setActiveMode] = useState('tutor');
  const [isBankOpen, setIsBankOpen] = useState(true);

  const activeTopic =
    ALL_BUILT_IN_TOPICS.find((t) => t.id === activeTopicId) || ALL_BUILT_IN_TOPICS[0];

  const [messages, setMessages] = useState(() => {
    const saved = loadChatHistory();
    return saved && saved.length > 0 ? saved : [createWelcomeMessage(ALL_BUILT_IN_TOPICS[0])];
  });

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    saveChatHistory(messages);
  }, [messages]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleSelectTopic = (topicId) => {
    setActiveTopicId(topicId);
    const nextTopic = ALL_BUILT_IN_TOPICS.find((t) => t.id === topicId);
    if (nextTopic) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-switch-${Date.now()}`,
          role: 'assistant',
          text: `Switched to **${nextTopic.title}** (${nextTopic.subject}). Ready when you are!`,
          suggestions: ['Explain this like I am a fresher', 'Show a worked example'],
        },
      ]);
    }
  };

  const handleNextTopic = () => {
    const idx = ALL_BUILT_IN_TOPICS.findIndex((t) => t.id === activeTopicId);
    const next = ALL_BUILT_IN_TOPICS[(idx + 1) % ALL_BUILT_IN_TOPICS.length];
    handleSelectTopic(next.id);
  };

  const handleSendMessage = (text) => {
    const userMsg = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      text,
    };
    const reply = generateTutorReply(text, activeTopic, notes);
    const assistantMsg = {
      id: `msg-a-${Date.now() + 1}`,
      role: 'assistant',
      text: reply.text,
      suggestions: reply.suggestions,
    };
    setMessages((prev) => [...prev, userMsg, assistantMsg]);
  };

  const handleClearChat = () => {
    setMessages([createWelcomeMessage(activeTopic)]);
  };

  const handleAddNote = ({ title, topic, content, isWeak }) => {
    const newNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      topic,
      content,
      isWeak: Boolean(isWeak),
      createdAt: new Date().toISOString(),
    };
    setNotes((prev) => {
      // Avoid duplicate weak-topic entries from repeated exam mistakes
      if (isWeak && prev.some((n) => n.title === title && n.isWeak)) {
        return prev;
      }
      return [newNote, ...prev];
    });
  };

  const handleToggleWeak = (id) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isWeak: !n.isWeak } : n))
    );
  };

  const handleDeleteNote = (id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleMarkComplete = (topicId) => {
    setProgress((prev) => ({
      ...prev,
      completedTopics: prev.completedTopics.includes(topicId)
        ? prev.completedTopics
        : [...prev.completedTopics, topicId],
    }));
  };

  const handleUnlockLevel = (topicId, level) => {
    setProgress((prev) => ({
      ...prev,
      unlockedDrills: {
        ...prev.unlockedDrills,
        [topicId]: Math.max(prev.unlockedDrills[topicId] || 0, level),
      },
    }));
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 border-b border-zinc-800 bg-zinc-950/90 px-4 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsBankOpen((v) => !v)}
            title="Toggle Knowledge Bank"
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
          <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-medium">
            <ShieldCheck className="w-3 h-3" />
            100% Offline Tutor
          </span>
        </div>

        {/* Modes */}
        <nav className="flex items-center gap-1 bg-zinc-900/80 p-1 rounded-xl border border-zinc-800 overflow-x-auto">
          {MODES.map((mode) => {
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
            subjectPacks={SUBJECT_PACKS}
            activeTopicId={activeTopicId}
            onSelectTopic={handleSelectTopic}
            completedTopics={progress.completedTopics}
            notes={notes}
            onAddNote={handleAddNote}
            onToggleWeak={handleToggleWeak}
            onDeleteNote={handleDeleteNote}
            onClearAll={() => setNotes([])}
            onExportJSON={() => exportNotesAsJSON(notes)}
          />
        )}

        <main className="flex-1 overflow-y-auto bg-zinc-950">
          {activeMode === 'tutor' && (
            <TutorChatPanel
              messages={messages}
              activeTopic={activeTopic}
              onSendMessage={handleSendMessage}
              onClearChat={handleClearChat}
            />
          )}
          {activeMode === 'concept' && (
            <ConceptGuideView
              activeTopic={activeTopic}
              onNextTopic={handleNextTopic}
              onMarkComplete={handleMarkComplete}
              isCompleted={progress.completedTopics.includes(activeTopic.id)}
            />
          )}
          {activeMode === 'drills' && (
            <PracticeDrillsView
              activeTopic={activeTopic}
              unlockedLevel={progress.unlockedDrills[activeTopic.id] || 0}
              onUnlockLevel={handleUnlockLevel}
            />
          )}
          {activeMode === 'cheatsheet' && (
            <CheatSheetView activeTopic={activeTopic} />
          )}
          {activeMode === 'exam' && (
            <MockExamView
              builtInTopics={ALL_BUILT_IN_TOPICS}
              customNotes={notes}
              onSaveMistakeToWeakBank={handleAddNote}
            />
          )}
        </main>
      </div>
    </div>
  );
}