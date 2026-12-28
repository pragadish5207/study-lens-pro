import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  FileText,
  Dumbbell,
  GraduationCap,
  PanelLeft,
  Sparkles,
  MessageSquare,
  Zap,
  Cpu,
  Settings,
  CheckCircle2,
} from 'lucide-react';
import KnowledgeBank from './components/KnowledgeBank';
import TutorChatPanel from './components/TutorChatPanel';
import ConceptGuideView from './components/ConceptGuideView';
import CheatSheetView from './components/CheatSheetView';
import PracticeDrillsView from './components/PracticeDrillsView';
import MockExamView from './components/MockExamView';
import OfflineBrainDrawer from './components/OfflineBrainDrawer';
import OnlineSettingsModal from './components/OnlineSettingsModal';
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
    text: `Welcome to **Study-Lens Pro**!\n\nWe are studying **${topic.title}** (${topic.subject}). Switch between **Fast (Online)** and **Offline (Local Brain)** in the top-right, or ask me to explain this like you're a fresher.`,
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

  const handleSendMessage = async (text) => {
    const userMsg = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      text,
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);

    // 1. Fast (Online) Mode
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
            text: `⚠️ **Fast (Online) endpoint not configured** (no \`/api/chat\` or API key set). Click the gear icon next to "Fast (Online)" to configure one, or switch to Offline mode.\n\n---\n*Local Tutor Fallback:*\n${fallback.text}`,
            suggestions: fallback.suggestions,
          },
        ]);
      }
      return;
    }

    // 2. Offline (Local Brain) Mode with WebLLM streaming if loaded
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

    // 3. Instant Built-in Local Tutor (when WebLLM model isn't downloaded yet)
    const reply = generateTutorReply(text, activeTopic, notes);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        text: reply.text,
        suggestions: reply.suggestions,
      },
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

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Top Header */}
      <header className="h-14 border-b border-zinc-800 bg-zinc-950/95 px-4 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsBankOpen((v) => !v)}
            title="Toggle Sidebar"
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm tracking-tight text-zinc-100 hidden sm:inline">
              Study-Lens Pro
            </span>
          </div>
        </div>

        {/* Mode Tabs */}
        <nav className="flex items-center gap-1 bg-zinc-900/80 p-1 rounded-xl border border-zinc-800 overflow-x-auto">
          {MODES.map((mode) => {
            const Icon = mode.icon;
            const active = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setActiveMode(mode.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-violet-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{mode.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Top-Right Compact Pill Switcher */}
        <div className="flex items-center gap-1.5">
          <div className="inline-flex items-center bg-zinc-900 p-1 rounded-full border border-zinc-800">
            <button
              type="button"
              onClick={() => setAiMode('online')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                aiMode === 'online'
                  ? 'bg-sky-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Zap className="w-3 h-3" />
              Fast (Online)
            </button>
            <button
              type="button"
              onClick={() => {
                setAiMode('offline');
                setIsOfflineDrawerOpen(true);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                aiMode === 'offline'
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {engineStatus === 'ready' ? (
                <CheckCircle2 className="w-3 h-3 text-emerald-300" />
              ) : (
                <Cpu className="w-3 h-3" />
              )}
              Offline (Local Brain)
            </button>
          </div>

          {aiMode === 'online' && (
            <button
              type="button"
              onClick={() => setIsOnlineModalOpen(true)}
              title="Configure Online Endpoint"
              className="p-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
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
            onToggleWeak={(id) =>
              setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, isWeak: !n.isWeak } : n)))
            }
            onDeleteNote={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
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
              onClearChat={() => setMessages([createWelcomeMessage(activeTopic)])}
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