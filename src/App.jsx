import React, { useState, useEffect, useRef } from 'react';
import {
  PanelLeft,
  Sparkles,
  Settings,
  Sun,
  Moon,
  ArrowLeft,
  X,
} from 'lucide-react';
import ChatSidebar from './components/ChatSidebar';
import KnowledgeBank from './components/KnowledgeBank';
import TutorChatPanel from './components/TutorChatPanel';
import ConceptGuideView from './components/ConceptGuideView';
import CheatSheetView from './components/CheatSheetView';
import PracticeDrillsView from './components/PracticeDrillsView';
import MockExamView from './components/MockExamView';
import OfflineBrainDrawer from './components/OfflineBrainDrawer';
import SettingsModal from './components/SettingsModal';
import LegalModal from './components/LegalModal';
import SeoHead from './components/SeoHead';
import { ALL_BUILT_IN_TOPICS } from './data/subjectPacks';
import { generateTutorReply } from './utils/tutorEngine';
import { callFastOnlineChat, getByokConfig } from './utils/onlineApi';
import { getGoogleAuth } from './utils/auth';
import { getModePrompt } from './utils/modePrompts';
import {
  loadNotes,
  saveNotes,
  loadSessions,
  saveSessions,
  loadProgress,
  saveProgress,
  loadUserProfile,
  saveUserProfile,
  loadFastUsage,
  saveFastUsage,
  exportNotesAsJSON,
} from './utils/storage';

export default function App() {
  const [notes, setNotes] = useState(() => loadNotes());
  const [progress, setProgress] = useState(() => loadProgress());
  const [profile, setProfile] = useState(() => loadUserProfile());
  const [hasByok, setHasByok] = useState(() => Boolean(getByokConfig().apiKey));
  const [googleAuth, setGoogleAuth] = useState(() => getGoogleAuth());
  const [serverUsage, setServerUsage] = useState(() => {
    const initialAuth = getGoogleAuth();
    const initialLimit = initialAuth ? 50 : 20;
    const saved = loadFastUsage();
    return {
      tier: initialAuth ? 'signed_in' : 'guest',
      used: saved.requests || 0,
      limit: initialLimit,
      remaining: Math.max(0, initialLimit - (saved.requests || 0)),
    };
  });

  const [sessions, setSessions] = useState(() => {
    const saved = loadSessions();
    return saved.length > 0
      ? saved
      : [{ id: `session-${Date.now()}`, title: 'New Study Session', messages: [] }];
  });
  const [activeSessionId, setActiveSessionId] = useState(() => {
    const saved = loadSessions();
    return saved.length > 0 ? saved[0].id : null;
  });

  const [activeTopicId, setActiveTopicId] = useState(ALL_BUILT_IN_TOPICS[0].id);
  const [activeMode, setActiveMode] = useState('tutor');
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [isMemoryDrawerOpen, setIsMemoryDrawerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState(null);
  const [showRulesReminder, setShowRulesReminder] = useState(() => {
    try {
      return !localStorage.getItem('slp_rules_ack_v1');
    } catch {
      return false;
    }
  });
  const [theme, setTheme] = useState('dark');

  // Hybrid AI Engine State
  const [aiMode, setAiMode] = useState('offline'); // 'online' | 'offline'
  const [isOfflineDrawerOpen, setIsOfflineDrawerOpen] = useState(false);
  const [selectedModelId, setSelectedModelId] = useState('');
  const [engineStatus, setEngineStatus] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error'
  const [progressInfo, setProgressInfo] = useState({ progress: 0, text: '' });
  const [errorMessage, setErrorMessage] = useState('');
  const engineRef = useRef(null);

  const activeTopic =
    ALL_BUILT_IN_TOPICS.find((t) => t.id === activeTopicId) || ALL_BUILT_IN_TOPICS[0];

  const currentSession =
    sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = currentSession?.messages || [];

  useEffect(() => {
    if (!activeSessionId && sessions.length > 0) {
      setActiveSessionId(sessions[0].id);
    }
  }, [activeSessionId, sessions]);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveUserProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveFastUsage({
      date: new Date().toISOString().slice(0, 10),
      requests: serverUsage.used,
      tokens: 0,
      dailyCap: serverUsage.limit,
    });
  }, [serverUsage]);

  const updateCurrentSessionMessages = (updater) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== currentSession?.id) return s;
        const nextMsgs = typeof updater === 'function' ? updater(s.messages) : updater;
        const firstUser = nextMsgs.find((m) => m.role === 'user');
        const nextTitle =
          firstUser && s.title === 'New Study Session'
            ? firstUser.text.slice(0, 28) + (firstUser.text.length > 28 ? '...' : '')
            : s.title;
        return { ...s, messages: nextMsgs, title: nextTitle };
      })
    );
  };

  const handleNewChat = () => {
    const newSession = {
      id: `session-${Date.now()}`,
      title: 'New Study Session',
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setActiveMode('tutor');
  };

  const handleDeleteSession = (id) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (remaining.length === 0) {
        const fresh = { id: `session-${Date.now()}`, title: 'New Study Session', messages: [] };
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (activeSessionId === id) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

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

  const isUnlimitedTier = serverUsage.tier === 'admin' || serverUsage.limit === null;
  const isFastLimitReached =
    aiMode === 'online' &&
    !hasByok &&
    !isUnlimitedTier &&
    serverUsage.used >= (serverUsage.limit || (googleAuth ? 50 : 20));

  const handleSendMessage = async (text) => {
    if (isFastLimitReached) return;

    const userMsg = { id: `msg-u-${Date.now()}`, role: 'user', text };
    const nextMessages = [...messages, userMsg];
    updateCurrentSessionMessages(nextMessages);

    if (aiMode === 'online') {
      try {
        const res = await callFastOnlineChat({
          messages: nextMessages,
          activeTopic,
          customNotes: notes,
          activeMode,
        });
        if (!res.byok) {
          setServerUsage({
            tier: res.tier || (googleAuth ? 'signed_in' : 'guest'),
            used: typeof res.used === 'number' ? res.used : 0,
            limit: res.limit === null ? null : (res.limit || (googleAuth ? 50 : 20)),
            remaining: res.remaining,
          });
        }
        updateCurrentSessionMessages((prev) => [
          ...prev,
          { id: `msg-a-${Date.now()}`, role: 'assistant', text: res.reply },
        ]);
      } catch (err) {
        if (err?.status === 429) {
          const ld = err.limitData || {};
          const lTier = ld.tier || (googleAuth ? 'signed_in' : 'guest');
          const lLimit = ld.limit || (lTier === 'signed_in' ? 50 : 20);
          setServerUsage({
            tier: lTier,
            used: ld.used || lLimit,
            limit: lLimit,
            remaining: 0,
          });
          updateCurrentSessionMessages((prev) => [
            ...prev,
            {
              id: `msg-a-${Date.now()}`,
              role: 'assistant',
              text: `**${ld.error || 'Hourly Fast Mode limit reached.'}** Switch to **Offline Mode (Privacy Mode)**${lTier === 'guest' ? ', **Sign in with Google (50/hr)**,' : ''} or add your own **BYOK Gemini API key** in Settings.`,
            },
          ]);
          return;
        }
        const fallback = generateTutorReply(text, activeTopic, notes);
        updateCurrentSessionMessages((prev) => [
          ...prev,
          {
            id: `msg-a-${Date.now()}`,
            role: 'assistant',
            text: `**Fast Mode (Online Mode) unavailable** (${err?.message || 'endpoint not configured'}).\n\n---\n${fallback.text}`,
          },
        ]);
      }
      return;
    }

    if (engineRef.current && engineStatus === 'ready') {
      const assistantId = `msg-a-${Date.now()}`;
      updateCurrentSessionMessages((prev) => [
        ...prev,
        { id: assistantId, role: 'assistant', text: '...' },
      ]);

      try {
        const modeKey = activeMode === 'drills' ? 'practice' : activeMode === 'cheatsheet' ? 'cheat' : activeMode;
        const systemPrompt = `${getModePrompt(modeKey)}\n\nActive topic: ${activeTopic.title} (${activeTopic.subject}). Summary: ${activeTopic.summary}`;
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
          updateCurrentSessionMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, text: accumulated } : m))
          );
        }
      } catch {
        const fallback = generateTutorReply(text, activeTopic, notes);
        updateCurrentSessionMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: fallback.text } : m))
        );
      }
      return;
    }

    const reply = generateTutorReply(text, activeTopic, notes);
    updateCurrentSessionMessages((prev) => [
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
  const weakCount = notes.filter((n) => n.isWeak).length;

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
            onClick={() => setIsSidebarOpen((v) => !v)}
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
              Fast Mode (Online Mode)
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
              Offline Mode (Privacy Mode)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="Open Settings"
            className="p-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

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
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-black/50 md:hidden"
          />
        )}

        {isSidebarOpen && (
          <div className="fixed inset-y-0 left-0 z-40 md:static md:z-auto flex h-full">
            <ChatSidebar
              sessions={sessions}
              activeSessionId={currentSession?.id}
              onNewChat={handleNewChat}
              onSelectSession={(id) => {
                setActiveSessionId(id);
                setActiveMode('tutor');
                if (window.innerWidth < 768) setIsSidebarOpen(false);
              }}
              onDeleteSession={handleDeleteSession}
              notesCount={notes.length}
              weakCount={weakCount}
              onOpenMemoryBank={() => setIsMemoryDrawerOpen(true)}
              displayName={profile.displayName}
              onOpenSettings={() => setIsSettingsOpen(true)}
              isLight={isLight}
            />
          </div>
        )}

        <main className="flex-1 overflow-y-auto">
          {activeMode !== 'tutor' && (
            <div className="px-6 pt-4">
              <button
                type="button"
                onClick={() => setActiveMode('tutor')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Tutor
              </button>
            </div>
          )}

          {activeMode === 'tutor' && (
            <TutorChatPanel
              messages={messages}
              activeMode={activeMode}
              onSelectMode={setActiveMode}
              onSendMessage={handleSendMessage}
              onClearChat={handleNewChat}
              onUploadNoteFile={(title, content) =>
                handleAddNote({ title, topic: 'Uploaded File', content, isWeak: false })
              }
              isLight={isLight}
              aiMode={aiMode}
              isOfflineReady={engineStatus === 'ready'}
              isFastLimitReached={isFastLimitReached}
              isFastLimitBlocked={
                !hasByok &&
                !isUnlimitedTier &&
                serverUsage.used >= (serverUsage.limit || (googleAuth ? 50 : 20))
              }
              isGuest={!googleAuth}
              onDownloadOffline={() => setIsOfflineDrawerOpen(true)}
              onSwitchFast={() => setAiMode('online')}
              onSwitchOffline={() => setAiMode('offline')}
              onOpenSettings={() => setIsSettingsOpen(true)}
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

      {/* Memory Bank Slide-Over Drawer */}
      {isMemoryDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="relative h-full flex">
            <button
              type="button"
              onClick={() => setIsMemoryDrawerOpen(false)}
              aria-label="Close Memory Bank"
              className="absolute top-3.5 right-3.5 z-10 p-1.5 rounded-lg bg-zinc-800/80 text-zinc-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <KnowledgeBank
              notes={notes}
              isLight={isLight}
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
        </div>
      )}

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

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        displayName={profile.displayName}
        onSaveProfile={setProfile}
        serverUsage={serverUsage}
        onByokChange={setHasByok}
        onOpenLegal={(tab) => setLegalModalTab(tab)}
        googleAuth={googleAuth}
        onGoogleAuthChange={(auth) => {
          setGoogleAuth(auth);
          const nextLimit = auth ? 50 : 20;
          setServerUsage({
            tier: auth ? 'signed_in' : 'guest',
            used: 0,
            limit: nextLimit,
            remaining: nextLimit,
          });
        }}
      />

      <LegalModal
        isOpen={Boolean(legalModalTab)}
        initialTab={legalModalTab || 'privacy'}
        onClose={() => setLegalModalTab(null)}
      />

      {showRulesReminder && (
        <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-zinc-950 border border-zinc-800 p-5 space-y-4 shadow-2xl">
            <div className="space-y-2">
              <h2 className="text-base font-bold text-zinc-100">Welcome to Study-Lens Pro</h2>
              <p className="text-xs leading-relaxed text-zinc-400">
                Before you start, please take a quick look at our Privacy Policy, Terms &amp; Conditions, and Usage Rules (including the 50/day Fast Mode (Online Mode) limit and Offline Mode (Privacy Mode)).
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setLegalModalTab('privacy');
                }}
                className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-medium cursor-pointer"
              >
                Read Rules &amp; Privacy
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.setItem('slp_rules_ack_v1', 'true');
                  } catch {
                    // Ignore storage errors
                  }
                  setShowRulesReminder(false);
                }}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}