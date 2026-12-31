import React, { useState } from 'react';
import {
  X,
  User,
  Gauge,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  LogIn,
  LogOut,
} from 'lucide-react';
import {
  getByokConfig,
  saveByokConfig,
  forgetByokKey,
  testByokKey,
  getDevKey,
  saveDevKey,
} from '../utils/onlineApi';
import {
  getGoogleClientId,
  loadGoogleGsiScript,
  saveGoogleAuth,
  clearGoogleAuth,
} from '../utils/auth';

export default function SettingsModal({
  isOpen,
  onClose,
  displayName,
  onSaveProfile,
  serverUsage,
  onByokChange,
  onOpenLegal,
  googleAuth,
  onGoogleAuthChange,
}) {
  const initialByok = getByokConfig();
  const [nameInput, setNameInput] = useState(displayName || 'Student');
  const [apiKey, setApiKey] = useState(initialByok.apiKey);
  const [remember, setRemember] = useState(initialByok.remember);
  const [showKey, setShowKey] = useState(false);
  const [testStatus, setTestStatus] = useState(null); // { ok: boolean, message: string } | null
  const [testing, setTesting] = useState(false);
  const [devKey, setDevKey] = useState(() => getDevKey());
  const [showDevBypass, setShowDevBypass] = useState(false);
  const [authError, setAuthError] = useState('');

  if (!isOpen) return null;

  const hasByok = Boolean(apiKey.trim());
  const tier = serverUsage?.tier || (googleAuth ? 'signed_in' : 'guest');
  const used = serverUsage?.used || 0;
  const limit = serverUsage?.limit ?? (tier === 'signed_in' ? 50 : 20);
  const isUnlimited = tier === 'admin' || limit === null;
  const pct = isUnlimited ? 0 : Math.min(100, Math.round((used / Math.max(1, limit)) * 100));

  const handleGoogleSignIn = async () => {
    setAuthError('');
    const clientId = getGoogleClientId();
    if (!clientId) {
      setAuthError('Google Sign-In is not configured (missing VITE_GOOGLE_CLIENT_ID).');
      return;
    }
    try {
      const gsi = await loadGoogleGsiScript();
      gsi.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response?.credential) {
            const auth = saveGoogleAuth(response.credential);
            if (auth) onGoogleAuthChange?.(auth);
          } else {
            setAuthError('Google Sign-In did not return a credential.');
          }
        },
      });
      gsi.prompt();
    } catch (err) {
      setAuthError(err?.message || 'Could not start Google Sign-In.');
    }
  };

  const handleGoogleSignOut = () => {
    clearGoogleAuth();
    onGoogleAuthChange?.(null);
  };

  const handleTestKey = async () => {
    setTesting(true);
    setTestStatus(null);
    const res = await testByokKey(apiKey);
    setTestStatus(res);
    setTesting(false);
  };

  const handleForgetKey = () => {
    forgetByokKey();
    setApiKey('');
    setRemember(false);
    setTestStatus(null);
    onByokChange(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSaveProfile({ displayName: nameInput });
    saveByokConfig({ apiKey, remember });
    saveDevKey(devKey);
    onByokChange(Boolean(apiKey.trim()));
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

        {/* Optional Google Account */}
        <div className="space-y-2 pt-2 border-t border-zinc-800/80">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Account (Optional)
          </h3>
          {googleAuth ? (
            <div className="rounded-xl bg-zinc-900/70 border border-zinc-800 p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-100 truncate">{googleAuth.name}</p>
                <p className="text-[11px] text-zinc-400 truncate">{googleAuth.email}</p>
              </div>
              <button
                type="button"
                onClick={handleGoogleSignOut}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-100 text-zinc-900 text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign in with Google (50/hr)
              </button>
              <p className="text-[10px] text-zinc-500">
                Optional. Guests still get 20/hr in Fast Mode and unlimited Offline Mode.
              </p>
              {authError && (
                <p className="text-[11px] text-amber-300">{authError}</p>
              )}
            </div>
          )}
        </div>

        {/* Usage & Limits */}
        <div className="space-y-2.5 pt-2 border-t border-zinc-800/80">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-sky-400" />
            Usage & Limits (Fast Mode (Online Mode))
          </h3>

          {hasByok ? (
            <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3 flex items-center gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>BYOK active — unlimited by app cap</span>
            </div>
          ) : isUnlimited ? (
            <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3 flex items-center gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Admin: Unlimited</span>
            </div>
          ) : (
            <div className="rounded-xl bg-zinc-900/70 border border-zinc-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300">
                  {tier === 'signed_in' ? 'Signed in' : 'Guest'}:{' '}
                  <strong>
                    {used} / {limit} this hour
                  </strong>
                </span>
                <span className="text-zinc-400 text-[11px]">
                  {Math.max(0, limit - used)} left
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
          )}
        </div>

        {/* API Key (BYOK) */}
        <div className="space-y-2.5 pt-2 border-t border-zinc-800/80">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-violet-400" />
            API Key (BYOK)
          </h3>
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            Provide your own Gemini API key to bypass the 50/day shared cap. Stored in{' '}
            <code className="text-zinc-300">sessionStorage</code> by default and never sent to our servers.
          </p>

          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setTestStatus(null);
                }}
                placeholder="AIza..."
                className="w-full pl-3 pr-9 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? 'Hide key' : 'Show key'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            <button
              type="button"
              onClick={handleTestKey}
              disabled={!apiKey.trim() || testing}
              className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-xs text-zinc-200 font-medium cursor-pointer"
            >
              {testing ? 'Testing...' : 'Test key'}
            </button>
          </div>

          {testStatus && (
            <div
              className={`flex items-center gap-1.5 text-[11px] ${
                testStatus.ok ? 'text-emerald-300' : 'text-red-300'
              }`}
            >
              {testStatus.ok ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{testStatus.message}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-zinc-600 bg-zinc-900 text-violet-500"
              />
              Remember on this device
            </label>

            {apiKey && (
              <button
                type="button"
                onClick={handleForgetKey}
                className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Forget key
              </button>
            )}
          </div>
        </div>

        {/* Developer Bypass (collapsed by default) */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowDevBypass((v) => !v)}
            className="text-[11px] text-zinc-500 hover:text-zinc-300 underline underline-offset-2 cursor-pointer"
          >
            {showDevBypass ? 'Hide Developer Bypass' : 'Developer Bypass'}
          </button>
          {showDevBypass && (
            <div className="mt-2 space-y-1.5">
              <input
                type="password"
                value={devKey}
                onChange={(e) => setDevKey(e.target.value)}
                placeholder="Enter DEV_BYPASS_SECRET (sessionStorage only)"
                className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
              />
              <p className="text-[10px] text-zinc-500">
                Sent as <code>X-SLP-Dev-Key</code> header to skip the 50/day limit while testing.
              </p>
            </div>
          )}
        </div>

        {/* Legal & Rules */}
        <div className="space-y-2 pt-2 border-t border-zinc-800/80">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Legal &amp; Rules
          </h3>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
            {[
              { id: 'privacy', label: 'Privacy Policy' },
              { id: 'terms', label: 'Terms & Conditions' },
              { id: 'rules', label: 'Usage Rules & Violations' },
              { id: 'contact', label: 'AI Disclaimer & Contact' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenLegal?.(item.id)}
                className="text-zinc-300 hover:text-violet-300 underline underline-offset-2 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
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
