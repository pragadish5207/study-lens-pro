import React, { useState, useEffect } from 'react';
import { X, Shield, FileText, AlertTriangle, Mail, ArrowLeft } from 'lucide-react';

const TABS = [
  { id: 'privacy', label: 'Privacy Policy', icon: Shield },
  { id: 'terms', label: 'Terms & Conditions', icon: FileText },
  { id: 'rules', label: 'Usage Rules & Violations', icon: AlertTriangle },
  { id: 'contact', label: 'AI Disclaimer & Contact', icon: Mail },
];

export default function LegalModal({ isOpen, initialTab = 'privacy', onClose }) {
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-zinc-950 border border-zinc-800 shadow-2xl flex flex-col max-h-[88vh] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-sm font-bold text-zinc-100">Legal &amp; Rules</h2>
              <p className="text-[11px] text-zinc-400">Effective date: December 31, 2026</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Legal & Rules"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-zinc-800/80 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-violet-600/20 text-violet-200 border border-violet-500/40'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div
          className="flex-1 overflow-y-auto px-5 py-5 space-y-4 text-xs leading-relaxed text-zinc-300"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-zinc-100">Privacy Policy</h3>
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
                  <p className="font-semibold text-zinc-100 mb-1">Offline Mode (Privacy Mode)</p>
                  <p className="text-zinc-400">
                    Notes, chat history, Memory Bank, mock exams, and downloaded local models stay on your device. Nothing is sent to external servers in this mode.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
                  <p className="font-semibold text-zinc-100 mb-1">Fast Mode (Online Mode)</p>
                  <p className="text-zinc-400">
                    Prompts go through our Vercel serverless backend (<code className="text-zinc-200">api/fast-chat.js</code>) to the Google Gemini API (<code className="text-zinc-200">gemini-3.5-flash-lite</code>).
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
                  <p className="font-semibold text-zinc-100 mb-1">Optional Google Sign-In &amp; Rate-Limit Tracking</p>
                  <p className="text-zinc-400">
                    Google Sign-In is optional. If used, we verify your Google ID token on our server and store only an hourly counter keyed to your Google account ID (<code className="text-zinc-200">sub</code>) in Upstash Redis. For guests, we use an anonymous signed cookie ID (with IP fallback). No prompt contents are saved in Redis.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
                  <p className="font-semibold text-zinc-100 mb-1">BYOK Keys</p>
                  <p className="text-zinc-400">
                    User-provided Gemini API keys are stored in your browser (<code className="text-zinc-200">sessionStorage</code> by default, or <code className="text-zinc-200">localStorage</code> if &ldquo;Remember on this device&rdquo; is checked) and sent directly from your browser to Google—never stored on our servers.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'terms' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-zinc-100">Terms &amp; Conditions</h3>
              <ul className="space-y-2.5 list-disc pl-5 text-zinc-300">
                <li>
                  Study-Lens Pro is provided for <strong className="text-zinc-100">educational use only</strong> on an &ldquo;as is&rdquo; basis using free-tier infrastructure (Vercel, Upstash, Google Gemini), so uptime and response speed may vary.
                </li>
                <li>
                  Built-in <strong className="text-zinc-100">Fast Mode (Online Mode)</strong> is capped at <strong className="text-zinc-100">20 requests/hour (Guest)</strong> and <strong className="text-zinc-100">50 requests/hour (Signed-in Google user)</strong>. Once reached, you can switch to <strong className="text-zinc-100">Offline Mode (Privacy Mode)</strong> or add your own BYOK key.
                </li>
                <li>
                  Study-Lens Pro&apos;s code and design belong to <strong className="text-zinc-100">Pragadishwar (pragadish5207)</strong>. You retain full ownership of your notes and study content.
                </li>
              </ul>
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-zinc-100">Usage Rules &amp; Violations</h3>
              <ul className="space-y-2.5 list-disc pl-5 text-zinc-300">
                <li>
                  Do not spam, automate, or attempt to bypass the 50/day <strong className="text-zinc-100">Fast Mode (Online Mode)</strong> rate limit.
                </li>
                <li>
                  Do not enter sensitive personal data (passwords, bank details, government IDs) into <strong className="text-zinc-100">Fast Mode (Online Mode)</strong>.
                </li>
                <li>
                  Keep usage lawful and focused on studying and research.
                </li>
              </ul>
              <div className="p-3.5 rounded-xl bg-amber-950/25 border border-amber-500/30 text-amber-200">
                <p className="font-semibold mb-1">Violations</p>
                <p className="text-amber-200/85">
                  Repeated abuse or bypass attempts may result in temporary or permanent blocking of the anonymous ID/IP from the built-in Fast Mode backend. Offline Mode (Privacy Mode) and BYOK remain unaffected.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-zinc-100">AI Disclaimer &amp; Contact</h3>
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-2">
                <p className="font-semibold text-zinc-100">AI Accuracy Disclaimer</p>
                <p className="text-zinc-400">
                  AI-generated answers, formulas, and practice questions can occasionally contain errors. Always verify important facts, calculations, and definitions against official textbooks or syllabi before exams.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-1.5">
                <p className="font-semibold text-zinc-100">Contact</p>
                <p className="text-zinc-400">
                  Questions, feedback, or issues? Reach out at:{' '}
                  <a
                    href="mailto:pragadishwar5207@gmail.com"
                    className="text-violet-400 hover:text-violet-300 underline"
                  >
                    pragadishwar5207@gmail.com
                  </a>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-zinc-800 flex justify-end shrink-0 bg-zinc-950">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
