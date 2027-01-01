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
              <p className="text-[11px] text-zinc-400">
                Study-Lens Pro · Last updated: January 1, 2027
              </p>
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
              <p className="text-zinc-400">
                This notice applies to <strong className="text-zinc-200">Study-Lens Pro</strong> (
                <a
                  href="https://study-lens-pro.vercel.app"
                  target="_blank"
                  rel="noreferrer"
                  className="text-violet-400 hover:text-violet-300 underline"
                >
                  https://study-lens-pro.vercel.app
                </a>
                ), operated by Pragadishwar.
              </p>
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
                  <p className="font-semibold text-zinc-100 mb-1">Data Collected &amp; Processed</p>
                  <ul className="list-disc pl-4 space-y-1 text-zinc-400">
                    <li>
                      <strong className="text-zinc-200">Google OAuth (optional):</strong> If you sign in with Google, we process your basic profile details (name, email, avatar) and verify your ID token server-side to apply your account tier (50/hr or Admin allowlist via <code className="text-zinc-200">ADMIN_EMAILS</code>).
                    </li>
                    <li>
                      <strong className="text-zinc-200">Chat Prompts &amp; Study Modes:</strong> In Fast Mode (Online Mode), prompts and selected study mode are sent to <code className="text-zinc-200">/api/fast-chat</code> and forwarded to Google Gemini (<code className="text-zinc-200">gemini-3.5-flash-lite</code>).
                    </li>
                    <li>
                      <strong className="text-zinc-200">Rate-Limit &amp; Usage Counters:</strong> Hourly counters are stored in Upstash Redis (keyed by verified Google <code className="text-zinc-200">sub</code> for signed-in users, or signed cookie / IP fallback for guests). Prompt text is not stored in Redis.
                    </li>
                  </ul>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
                  <p className="font-semibold text-zinc-100 mb-1">BYOK (Bring Your Own Key) Storage</p>
                  <p className="text-zinc-400">
                    User-provided Gemini API keys are stored in your browser (<code className="text-zinc-200">sessionStorage</code> by default, or <code className="text-zinc-200">localStorage</code> only if &ldquo;Remember on this device&rdquo; is checked). BYOK requests go directly from your browser to Google and are never sent to Study-Lens Pro servers for shared quota tracking.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
                  <p className="font-semibold text-zinc-100 mb-1">Offline Mode (Privacy Mode)</p>
                  <p className="text-zinc-400">
                    Notes, chat history, Memory Bank, and downloaded local WebLLM models stay on your device in local browser storage. Nothing is sent to external servers while using Offline Mode.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
                  <p className="font-semibold text-zinc-100 mb-1">Your Data Rights &amp; Alignment</p>
                  <p className="text-zinc-400">
                    This policy is designed to align with applicable privacy principles, including India&apos;s Digital Personal Data Protection Act, 2023. You can clear local data anytime in your browser. For data-rights or deletion requests regarding server-side records, contact{' '}
                    <a
                      href="mailto:pragadishwar5207@gmail.com"
                      className="text-violet-400 hover:text-violet-300 underline"
                    >
                      pragadishwar5207@gmail.com
                    </a>
                    .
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
                  <strong className="text-zinc-100">Acceptable Use:</strong> Study-Lens Pro is provided for lawful educational and study use. You retain ownership of your notes and study content; app code and design belong to Pragadishwar (<code className="text-zinc-200">pragadish5207</code>).
                </li>
                <li>
                  <strong className="text-zinc-100">Access Tiers &amp; Hourly Rate Limits:</strong> Built-in <strong className="text-zinc-100">Fast Mode (Online Mode)</strong> is limited to <strong className="text-zinc-100">20 requests/hour (Guest)</strong> and <strong className="text-zinc-100">50 requests/hour (Signed-in via Google)</strong>. Accounts allowlisted via <code className="text-zinc-200">ADMIN_EMAILS</code> have unlimited server access. <strong className="text-zinc-100">BYOK</strong> keys and <strong className="text-zinc-100">Offline Mode (Privacy Mode)</strong> are not capped by our server quota.
                </li>
                <li>
                  <strong className="text-zinc-100">Suspension &amp; Abuse Prevention:</strong> We reserve the right to throttle, suspend, or block access to the shared Fast Mode backend to prevent abuse or protect infrastructure stability.
                </li>
                <li>
                  <strong className="text-zinc-100">Changes &amp; Availability:</strong> We may modify features, limits, or AI models at any time. Because Study-Lens Pro runs on cloud and third-party AI APIs (Vercel, Upstash, Google Gemini), temporary upstream issues (such as HTTP 503 or high demand) may occur and uninterrupted uptime is not guaranteed.
                </li>
              </ul>
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-zinc-100">Usage Rules &amp; Violations</h3>
              <ul className="space-y-2.5 list-disc pl-5 text-zinc-300">
                <li>No automated scraping, bot traffic, or spamming of <code className="text-zinc-200">/api/fast-chat</code>.</li>
                <li>No rate-limit circumvention or attempts to bypass the 20/hr (Guest) or 50/hr (Signed-in) Fast Mode limits.</li>
                <li>No prompt injection, credential harvesting, or attempts to abuse server/API resources.</li>
                <li>No cheating on proctored exams, assessments, or restricted academic evaluations.</li>
                <li>No unlawful, harmful, or sensitive personal data (passwords, bank details, government IDs) submitted to Fast Mode (Online Mode).</li>
              </ul>
              <div className="p-3.5 rounded-xl bg-amber-950/25 border border-amber-500/30 text-amber-200">
                <p className="font-semibold mb-1">Enforcement</p>
                <p className="text-amber-200/85">
                  Violations may result in temporary throttling, session/token revocation, or access blocks from the shared Fast Mode backend. Offline Mode (Privacy Mode) and user-supplied BYOK keys remain unaffected.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-zinc-100">AI Disclaimer &amp; Contact</h3>
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-2">
                <p className="font-semibold text-zinc-100">AI Study Aid Disclaimer</p>
                <p className="text-zinc-400">
                  Study-Lens Pro is an AI study aid supporting Concept, Practice, Cheat Sheet, and Mock Exam modes. AI-generated outputs can contain inaccuracies, accounting/tax/legal errors, or hallucinations. Always verify important formulas, rules, and conclusions against official textbooks, ICAI/university syllabi, and qualified professionals before relying on them for exams or real-world decisions.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-1.5">
                <p className="font-semibold text-zinc-100">Operator / Admin Contact</p>
                <p className="text-zinc-400">
                  For support, privacy requests, or abuse reports, contact:{' '}
                  <a
                    href="mailto:pragadishwar5207@gmail.com"
                    className="text-violet-400 hover:text-violet-300 underline"
                  >
                    pragadishwar5207@gmail.com
                  </a>
                </p>
              </div>
              <p className="text-[11px] text-zinc-500 italic">
                Note: This policy text is a product notice provided for transparency and does not constitute formal legal counsel.
              </p>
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
