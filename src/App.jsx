import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  FileText,
  Dumbbell,
  GraduationCap,
  PanelLeft,
  Sparkles,
  MessageSquare,
  Settings,
  Sun,
  Moon,
} from 'lucide-react';
import KnowledgeBank from './components/KnowledgeBank';
import TutorChatPanel from './components/TutorChatPanel';
import ConceptGuideView from './components/ConceptGuideView';
import CheatSheetView from './components/CheatSheetView';
import PracticeDrillsView from './components/PracticeDrillsView';
import MockExamView from './components/MockExamView';
import OfflineBrainDrawer from './components/OfflineBrainDrawer';
import OnlineSettingsModal from './components/OnlineSettingsModal';
import SeoHead from './components/SeoHead';
import { SUBJECT_PACKS, ALL_BUILT_IN_TOPICS } from './data/subjectPacks';
import { generateTutorReply } from './utils/tutorEngine';
import { callFastOnlineChat } from './utils/onlineApi';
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
  { id: 'tutor', label: 'Tutor', icon: MessageSquare },
  { id: 'concept', label: 'Concept Guide', icon: BookOpen },
  { id: 'drills', label: 'Practice Drills', icon: Dumbbell },
  { id: 'cheatsheet', label: 'Cheat Sheet', icon: FileText },
  { id: 'exam', label: 'Mock Exam', icon: GraduationCap },
];

export default function App() {
  const [notes, setNotes] = useState(() => loadNotes());
  const [progress, setProgress] = useState(() => loadProgress());
  const [activeTopicId, setActiveTopicId] = useState(ALL_BUILT_IN_TOPICS[0].id);
  const [activeMode, setActiveMode] = useState('tutor');
  const [isBankOpen, setIsBankOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [theme, setTheme] = useState('dark');

  // Hybrid AI Engine State
  const [aiMode, setAiMode] = useState('offline'); // 'online' | 'offline'
  const [isOfflineDrawerOpen, setIsOfflineDrawerOpen] = useState(false);
  const [isOnlineModalOpen, setIsOnlineModalOpen] = useState(false);
  const [selectedModelId, setSelectedModelId] = useState('');
  const [engineStatus, setEngineStatus] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error'
  const [progressInfo, setProgressInfo] = useState({ progress: 0, text: '' });
  const [errorMessage, setErrorMessage] = useState('');
  const engineRef = useRef(null);

  const activeTopic =
    ALL_BUILT_IN_TOPICS.find((t) => t.id === activeTopicId) || ALL_BUILT_IN_TOPICS[0];

  const [messages, setMessages] = useState(() => loadChatHistory() || []);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    saveChatHistory(messages);
  }, [messages]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleStartDownload = async (modelId) => {
    if (!modelId) return;
    setSelectedModelId(modelId);
    setEngineStatus('loading');
    setErrorMessage('');
    setProgressInfo({ progress: 0, text: 'Starting WebGPU worker...' });

    try {
      const { CreateWebWorkerMLCEngine } = await import('@mlc-ai/web-llm');
      const worker = new Worker(new URL('./workers/llmWorker.js', import.meta.url), {
        type: 'module',
      });

      const engine = await CreateWebWorkerMLCEngine(worker, modelId, {
        initProgressCallback: (report) => {
          setProgressInfo({
            progress: report.progress || 0,
            text: report.text || 'Loading model weights...',
          });
        },
      });

      engineRef.current = engine;
      setEngineStatus('ready');
    } catch (err) {
      setEngineStatus('error');
      setErrorMessage(err?.message || 'Failed to initialize WebGPU model.');
    }
  };

  const handleResetEngine = () => {
    engineRef.current = null;
    setEngineStatus('idle');
    setProgressInfo({ progress: 0, text: '' });
  };

  const handleNextTopic = () => {
    const idx = ALL_BUILT_IN_TOPICS.findIndex((t) => t.id === activeTopicId);
    const next = ALL_BUILT_IN_TOPICS[(idx + 1) % ALL_BUILT_IN_TOPICS.length];
    setActiveTopicId(next.id);
  };

  const handleSendMessage = async (text) => {
    const userMsg = { id: `msg-u-${Date.now()}`, role: 'user', text };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);

    if (aiMode === 'online') {
      try {
        const replyText = await callFastOnlineChat({
          messages: nextMessages,
          activeTopic,
          customNotes: notes,
        });
        setMessages((prev) => [
          ...prev,
          { id: `msg-a-${Date.now()}`, role: 'assistant', text: replyText },
        ]);
      } catch {
        const fallback = generateTutorReply(text, activeTopic, notes);
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-a-${Date.now()}`,
            role: 'assistant',
            text: `**Fast (Online) endpoint not configured.** Click the gear icon to set \`/api/chat\` or an API key.\n\n---\n${fallback.text}`,
          },
        ]);
      }
      return;
    }

    if (engineRef.current && engineStatus === 'ready') {
      const assistantId = `msg-a-${Date.now()}`;
      setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', text: '...' }]);

      try {
        const systemPrompt = `You are Study-Lens Pro, a fresher-friendly offline AI study tutor. Active topic: ${activeTopic.title} (${activeTopic.subject}). Summary: ${activeTopic.summary}`;
        const stream = await engineRef.current.chat.completions.create({
          messages: [
            { role: 'system', content: systemPrompt },
            ...nextMessages.slice(-6).map((m) => ({ role: m.role, content: m.text })),
          ],
          stream: true,
        });

        let accumulated = '';
        for await (const chunk of stream) {
          const delta = chunk.choices?.[0]?.delta?.content || '';
          accumulated += delta;
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, text: accumulated } : m))
          );
        }
      } catch {
        const fallback = generateTutorReply(text, activeTopic, notes);
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: fallback.text } : m))
        );
      }
      return;
    }

    const reply = generateTutorReply(text, activeTopic, notes);
    setMessages((prev) => [
      ...prev,
      { id: `msg-a-${Date.now()}`, role: 'assistant', text: reply.text },
    ]);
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
      if (isWeak && prev.some((n) => n.title === title && n.isWeak)) return prev;
      return [newNote, ...prev];
    });
  };

  const isLight = theme === 'light';

  return (
    <div
      className={`flex flex-col h-screen overflow-hidden transition-colors ${
        isLight ? 'bg-zinc-50 text-zinc-900' : 'bg-zinc-950 text-zinc-100'
      }`}
    >
      <SeoHead activeMode={activeMode} />

      {/* Minimal Top Bar */}
      <header
        className={`h-14 border-b px-4 flex items-center justify-between gap-3 shrink-0 ${
          isLight ? 'border-zinc-200 bg-white/90' : 'border-zinc-800/60 bg-zinc-950/95'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsBankOpen((v) => !v)}
            aria-label="Toggle Sidebar"
            className="p-2 rounded-lg hover:bg-zinc-800/40 text-zinc-400 hover:text-zinc-100 cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="font-semibold text-sm tracking-tight">Study-Lens Pro</span>
          </div>
        </div>

        {/* Slim Mode Switcher */}
        <nav className="hidden md:flex items-center gap-1">
          {MODES.map((mode) => {
            const Icon = mode.icon;
            const active = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setActiveMode(mode.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-zinc-800/90 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-violet-400' : ''}`} />
                {mode.label}
              </button>
            );
          })}
        </nav>

        {/* Compact Status Badge + Theme Toggle */}
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center bg-zinc-900 p-0.5 rounded-full border border-zinc-700/80">
            <button
              type="button"
              onClick={() => setAiMode('online')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                aiMode === 'online' ? 'bg-sky-500 text-zinc-950' : 'text-zinc-300'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  aiMode === 'online' ? 'bg-zinc-950' : 'bg-sky-400'
                }`}
              />
              Fast
            </button>
            <button
              type="button"
              onClick={() => {
                setAiMode('offline');
                setIsOfflineDrawerOpen(true);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                aiMode === 'offline' ? 'bg-violet-500 text-white' : 'text-zinc-300'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  engineStatus === 'ready'
                    ? 'bg-emerald-300'
                    : aiMode === 'offline'
                    ? 'bg-white'
                    : 'bg-zinc-500'
                }`}
              />
              Offline
            </button>
          </div>

          {aiMode === 'online' && (
            <button
              type="button"
              onClick={() => setIsOnlineModalOpen(true)}
              aria-label="Online settings"
              className="p-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label="Toggle theme"
            className="p-1.5 rounded-lg hover:bg-zinc-800/40 text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        {/* Mobile Backdrop */}
        {isBankOpen && (
          <div
            onClick={() => setIsBankOpen(false)}
            className="fixed inset-0 z-30 bg-black/50 md:hidden"
          />
        )}

        {isBankOpen && (
          <div className="fixed inset-y-0 left-0 z-40 md:static md:z-auto flex h-full">
            <KnowledgeBank
              subjectPacks={SUBJECT_PACKS}
              activeTopicId={activeTopicId}
              onSelectTopic={(id) => {
                setActiveTopicId(id);
                if (window.innerWidth < 768) setIsBankOpen(false);
              }}
              completedTopics={progress.completedTopics}
              notes={notes}
              onAddNote={handleAddNote}
              onToggleWeak={(id) =>
                setNotes((prev) =>
                  prev.map((n) => (n.id === id ? { ...n, isWeak: !n.isWeak } : n))
                )
              }
              onDeleteNote={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
              onClearAll={() => setNotes([])}
              onExportJSON={() => exportNotesAsJSON(notes)}
            />
          </div>
        )}

        <main className="flex-1 overflow-y-auto">
          {activeMode === 'tutor' && (
            <TutorChatPanel
              messages={messages}
              activeTopic={activeTopic}
              onSendMessage={handleSendMessage}
              onClearChat={() => setMessages([])}
              onSelectMode={setActiveMode}
              onUploadNoteFile={(title, content) =>
                handleAddNote({ title, topic: 'Uploaded File', content, isWeak: false })
              }
              onOpenMemoryBank={() => setIsBankOpen(true)}
            />
          )}
          {activeMode === 'concept' && (
            <ConceptGuideView
              activeTopic={activeTopic}
              onNextTopic={handleNextTopic}
              onMarkComplete={(topicId) =>
                setProgress((prev) => ({
                  ...prev,
                  completedTopics: prev.completedTopics.includes(topicId)
                    ? prev.completedTopics
                    : [...prev.completedTopics, topicId],
                }))
              }
              isCompleted={progress.completedTopics.includes(activeTopic.id)}
            />
          )}
          {activeMode === 'drills' && (
            <PracticeDrillsView
              activeTopic={activeTopic}
              unlockedLevel={progress.unlockedDrills[activeTopic.id] || 0}
              onUnlockLevel={(topicId, level) =>
                setProgress((prev) => ({
                  ...prev,
                  unlockedDrills: {
                    ...prev.unlockedDrills,
                    [topicId]: Math.max(prev.unlockedDrills[topicId] || 0, level),
                  },
                }))
              }
            />
          )}
          {activeMode === 'cheatsheet' && <CheatSheetView activeTopic={activeTopic} />}
          {activeMode === 'exam' && (
            <MockExamView
              builtInTopics={ALL_BUILT_IN_TOPICS}
              customNotes={notes}
              onSaveMistakeToWeakBank={handleAddNote}
            />
          )}
        </main>
      </div>

      <OfflineBrainDrawer
        isOpen={isOfflineDrawerOpen}
        onClose={() => setIsOfflineDrawerOpen(false)}
        selectedModelId={selectedModelId}
        onSelectModel={setSelectedModelId}
        engineStatus={engineStatus}
        progressInfo={progressInfo}
        errorMessage={errorMessage}
        onStartDownload={handleStartDownload}
        onResetEngine={handleResetEngine}
      />

      <OnlineSettingsModal
        isOpen={isOnlineModalOpen}
        onClose={() => setIsOnlineModalOpen(false)}
      />
    </div>
  );
}