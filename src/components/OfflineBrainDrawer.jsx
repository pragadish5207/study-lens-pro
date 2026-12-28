import React, { useEffect, useState } from 'react';
import {
  Cpu,
  HardDrive,
  Download,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Trash2,
  X,
  Sparkles,
} from 'lucide-react';
import {
  detectHardware,
  loadAvailableModels,
  requestPersistentStorage,
  clearWebLLMCache,
} from '../utils/hardwareDetect';

export default function OfflineBrainDrawer({
  isOpen,
  onClose,
  selectedModelId,
  onSelectModel,
  engineStatus, // 'idle' | 'loading' | 'ready' | 'error'
  progressInfo, // { progress: number, text: string }
  errorMessage,
  onStartDownload,
  onResetEngine,
}) {
  const [hw, setHw] = useState(null);
  const [models, setModels] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    async function init() {
      setLoadingCatalog(true);
      const [hwInfo, catalog] = await Promise.all([
        detectHardware(),
        loadAvailableModels().catch(() => []),
      ]);
      if (!cancelled) {
        setHw(hwInfo);
        setModels(catalog);
        if (!selectedModelId && hwInfo.recommendedId) {
          onSelectModel(hwInfo.recommendedId);
        }
        setLoadingCatalog(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [isOpen, selectedModelId, onSelectModel]);

  if (!isOpen) return null;

  const pct = Math.min(100, Math.max(0, Math.round((progressInfo?.progress || 0) * 100)));

  const handleDownloadClick = async () => {
    await requestPersistentStorage();
    onStartDownload(selectedModelId || hw?.recommendedId);
  };

  const handleClearCache = async () => {
    await clearWebLLMCache();
    onResetEngine();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-zinc-950 border-l border-zinc-800 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-violet-400" />
            <div>
              <h2 className="text-sm font-bold text-zinc-100">Offline Local Brain</h2>
              <p className="text-[11px] text-zinc-400">
                WebGPU in-browser LLM via Web Worker
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Hardware & Storage Summary */}
          <div className="rounded-xl bg-zinc-900/70 border border-zinc-800 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-violet-400" />
                WebGPU
              </span>
              <span className={hw?.hasWebGPU ? 'text-emerald-300 font-medium' : 'text-amber-300 font-medium'}>
                {hw ? (hw.hasWebGPU ? 'Supported' : 'Unavailable') : 'Checking...'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Device RAM</span>
              <span className="text-zinc-200">
                {hw?.deviceMemoryGB ? `${hw.deviceMemoryGB} GB` : 'Unknown'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-violet-400" />
                Available Storage
              </span>
              <span className="text-zinc-200">
                {hw?.storageAvailableMB != null
                  ? hw.storageAvailableMB >= 1024
                    ? `${(hw.storageAvailableMB / 1024).toFixed(1)} GB`
                    : `${hw.storageAvailableMB} MB`
                  : 'Unknown'}
              </span>
            </div>
          </div>

          {/* Compatibility Notice */}
          {hw && !hw.hasWebGPU && (
            <div className="rounded-xl bg-amber-950/30 border border-amber-500/30 p-3.5 flex items-start gap-2.5 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">WebGPU not detected on this browser/device</p>
                <p className="text-amber-200/80 mt-1">
                  You can still use <strong>Fast (Online)</strong> mode and all built-in offline study tools (Concept Guide, Drills, Cheat Sheet, Mock Exam).
                </p>
              </div>
            </div>
          )}

          {/* Status Badge */}
          {engineStatus === 'ready' && (
            <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                Ready Offline (Cached in Browser)
              </span>
              <span className="text-[11px] text-emerald-400/80 truncate max-w-[140px]">
                {selectedModelId}
              </span>
            </div>
          )}

          {/* Real Progress */}
          {engineStatus === 'loading' && (
            <div className="rounded-xl bg-zinc-900 border border-violet-500/30 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-violet-300">Downloading & Initializing...</span>
                <span className="font-mono text-zinc-200">{pct}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-violet-500 transition-all duration-200"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-[11px] text-zinc-400 break-words">
                {progressInfo?.text || 'Preparing WebGPU worker...'}
              </p>
            </div>
          )}

          {/* Error */}
          {engineStatus === 'error' && (
            <div className="rounded-xl bg-red-950/30 border border-red-500/30 p-3.5 space-y-2">
              <p className="text-xs font-semibold text-red-300">Model Load Failed</p>
              <p className="text-[11px] text-red-200/80">{errorMessage}</p>
              <button
                type="button"
                onClick={handleDownloadClick}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Download
              </button>
            </div>
          )}

          {/* Model Picker */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Select Local Model
            </h3>
            {loadingCatalog ? (
              <p className="text-xs text-zinc-500">Loading model catalog...</p>
            ) : (
              models.map((m) => {
                const isSelected = m.id === selectedModelId;
                const isRecommended = hw?.recommendedId === m.id;
                const sizeLabel =
                  m.vramMB >= 1024
                    ? `${(m.vramMB / 1024).toFixed(1)} GB`
                    : `${m.vramMB} MB`;

                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={engineStatus === 'loading'}
                    onClick={() => onSelectModel(m.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                      !hw?.hasWebGPU
                        ? 'opacity-50 cursor-not-allowed bg-zinc-900/30 border-zinc-800/60'
                        : isSelected
                        ? 'bg-violet-600/15 border-violet-500/60 cursor-pointer'
                        : 'bg-zinc-900/50 border-zinc-800/80 hover:border-zinc-700 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-[10px] font-semibold text-zinc-200">
                          {m.tier}
                        </span>
                        {isRecommended && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-semibold">
                            <Sparkles className="w-2.5 h-2.5" />
                            Recommended
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-zinc-400">{sizeLabel}</span>
                    </div>
                    <p className="text-xs font-medium text-zinc-100 mt-1 truncate">{m.id}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">{m.description}</p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 flex items-center justify-between gap-2 bg-zinc-950">
          <button
            type="button"
            onClick={handleClearCache}
            disabled={engineStatus === 'loading'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Cache
          </button>

          <button
            type="button"
            onClick={handleDownloadClick}
            disabled={!hw?.hasWebGPU || engineStatus === 'loading' || !selectedModelId}
            title={!hw?.hasWebGPU ? 'WebGPU is required for in-browser LLM weights' : undefined}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {!hw?.hasWebGPU
              ? 'WebGPU Unavailable'
              : engineStatus === 'ready'
              ? 'Reload Model'
              : 'Download & Load'}
          </button>
        </div>
      </div>
    </div>
  );
}
