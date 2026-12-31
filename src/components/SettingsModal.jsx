import React, { useState } from 'react';
import { X, User, Gauge, Globe, KeyRound, RotateCcw } from 'lucide-react';
import { getOnlineConfig, saveOnlineConfig } from '../utils/onlineApi';

export default function SettingsModal({
  isOpen,
  onClose,
  displayName,
  onSaveProfile,
  fastUsage,
  onUpdateDailyCap,
  onResetFastUsage,
}) {
  const initialOnline = getOnlineConfig();
  const [nameInput, setNameInput] = useState(displayName || 'Student');
  const [dailyCapInput, setDailyCapInput] = useState(fastUsage?.dailyCap || 50);
  const [endpoint, setEndpoint] = useState(initialOnline.endpoint);
  const [apiKey, setApiKey] = useState(initialOnline.apiKey);

  if (!isOpen) return null;

  const pct = Math.min(
    100,
    Math.round(((fastUsage?.requests || 0) / Math.max(1, dailyCapInput)) * 100)
  );

  const handleSave = (e) => {
    e.preventDefault();
    onSaveProfile({ displayName: nameInput });
    onUpdateDailyCap(Math.max(1, Number(dailyCapInput) || 50));
    saveOnlineConfig({ endpoint, apiKey });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <form
        onSubmit={handleSave}
        className="w-full max-w-md rounded-2xl bg-zinc-950 border border-zinc-800 p-5 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <h2 className="text-sm font-bold text-zinc-100">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-violet-400" />
            Profile
          </h3>
          <div>
            <label className="block text-xs text-zinc-300 mb-1">Display Name</label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Student"
              className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        {/* Usage & Limits */}
        <div className="space-y-2.5 pt-2 border-t border-zinc-800/80">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-sky-400" />
              Fast (Online) Usage & Limits
            </h3>
            <button
              type="button"
              onClick={onResetFastUsage}
              className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Today
            </button>
          </div>

          <div className="rounded-xl bg-zinc-900/70 border border-zinc-800 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300">
                Requests today: <strong>{fastUsage?.requests || 0}</strong> / {dailyCapInput}
              </span>
              <span className="text-zinc-400 font-mono text-[11px]">
                ~{fastUsage?.tokens || 0} tokens
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className={`h-full transition-all ${
                  pct >= 100 ? 'bg-red-500' : 'bg-sky-500'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-300 mb-1">
              Daily Request Cap (soft UI limit)
            </label>
            <input
              type="number"
              min={1}
              max={1000}
              value={dailyCapInput}
              onChange={(e) => setDailyCapInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        {/* Fast (Online) Endpoint */}
        <div className="space-y-2.5 pt-2 border-t border-zinc-800/80">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-violet-400" />
            Fast (Online) Endpoint
          </h3>
          <div>
            <label className="block text-xs text-zinc-300 mb-1">Endpoint URL</label>
            <input
              type="text"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              placeholder="/api/chat"
              className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-300 mb-1 flex items-center gap-1">
              <KeyRound className="w-3 h-3 text-zinc-400" />
              Optional API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl bg-zinc-900 text-zinc-300 text-xs font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
