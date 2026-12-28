"use client";

import { useState, useEffect } from "react";
import {
  HelpCircle,
  FileText,
  Scale,
  Bug,
  Activity,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  RefreshCw,
  Check,
  Copy,
  Send,
  Search,
  Trash2,
  Download,
} from "lucide-react";
import SpiderEmblem from "../ui/SpiderEmblem";
import api from "../../lib/axios";
import useChatStore from "../../store/chatStore";
import useLanguageStore from "../../store/languageStore";
import useChatSettingsStore from "../../store/chatSettingsStore";

const FAQS = [
  {
    q: "How do I register if my username is already taken?",
    a: "PulseChat lets multiple users share the same Full Name. If your chosen username is taken, the registration screen suggests available numbered options like @name1, @name2, and @name3 that you can click to use right away.",
  },
  {
    q: "How do I change the app language?",
    a: "Go to Settings → General → Language and pick English, Hindi, Spanish, French, Arabic, or Urdu. The interface updates instantly, persists on refresh, and switches to RTL automatically for Arabic and Urdu.",
  },
  {
    q: "How do I change the chat theme or wallpaper?",
    a: "Open Settings → Chats to switch between Dark, Light, System Default, and AMOLED Black themes, or pick Spider-Man Rain, Doodle Dark, Forest Teal, Midnight Navy, or Charcoal wallpaper.",
  },
  {
    q: "How do I enable Two-Step Verification or change my password?",
    a: "Open Settings → Account. From there you can manage your 6-digit hashed Two-Step Verification PIN, toggle security notifications, change your password, download a verified JSON account report, or permanently delete your account.",
  },
  {
    q: "How are images, videos, audio, and PDFs stored?",
    a: "Uploads are validated for size (up to 15 MB) and safe file types. When all three Cloudinary credentials are configured on the backend, files are stored in Cloudinary; otherwise PulseChat falls back to local server storage.",
  },
  {
    q: "How do I block or unblock someone?",
    a: "Open Settings → Privacy → Blocked contacts to search contacts to block or unblock existing blocked users directly in MongoDB.",
  },
];

const LICENSES = [
  { name: "Next.js", version: "16.x", license: "MIT", role: "Frontend React framework" },
  { name: "React", version: "19.x", license: "MIT", role: "UI rendering library" },
  { name: "Tailwind CSS", version: "4.x", license: "MIT", role: "Utility-first CSS styling" },
  { name: "Zustand", version: "5.x", license: "MIT", role: "Lightweight state management" },
  { name: "Socket.IO", version: "4.x", license: "MIT", role: "Real-time messaging & presence" },
  { name: "Lucide Icons", version: "1.x", license: "ISC", role: "Iconography" },
  { name: "Express", version: "5.x", license: "MIT", role: "Backend HTTP server" },
  { name: "Mongoose / MongoDB", version: "9.x", license: "MIT", role: "Database ORM" },
  { name: "Cloudinary SDK", version: "2.x", license: "MIT", role: "Cloud media storage" },
  { name: "bcryptjs & jsonwebtoken", version: "3.x / 9.x", license: "MIT", role: "Password hashing & JWT auth" },
];

export default function HelpSettingsPanel() {
  // 'overview' | 'faq' | 'terms' | 'licenses' | 'bug'
  const [subView, setSubView] = useState("overview");
  const [health, setHealth] = useState(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  // FAQ state
  const [faqQuery, setFaqQuery] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  // Bug report state
  const [bugCategory, setBugCategory] = useState("UI / Design");
  const [bugMessage, setBugMessage] = useState("");
  const [bugSubmitted, setBugSubmitted] = useState(false);
  const [copiedDiag, setCopiedDiag] = useState(false);
  const [savedReports, setSavedReports] = useState([]);
  const [copiedReportId, setCopiedReportId] = useState("");

  const socketConnected = useChatStore((state) => state.socketConnected);
  const language = useLanguageStore((state) => state.language);
  const theme = useChatSettingsStore((state) => state.theme);
  const wallpaper = useChatSettingsStore((state) => state.wallpaper);

  const checkHealth = async () => {
    setCheckingHealth(true);
    try {
      const res = await api.get("/api/health");
      setHealth({ ok: true, ...res.data });
    } catch (err) {
      setHealth({ ok: false, message: err.message || "Backend unreachable" });
    } finally {
      setCheckingHealth(false);
    }
  };

  const loadSavedReports = () => {
    try {
      const list = JSON.parse(localStorage.getItem("pc_bug_reports") || "[]");
      setSavedReports(Array.isArray(list) ? list : []);
    } catch {
      setSavedReports([]);
    }
  };

  useEffect(() => {
    checkHealth();
    loadSavedReports();
  }, []);

  const buildDiagnosticText = () => {
    return [
      "PulseChat Diagnostic Report",
      `Date: ${new Date().toISOString()}`,
      `Category: ${bugCategory}`,
      `Server: ${health?.ok ? "Online" : "Offline"}`,
      `Database: ${health?.database?.status || "unknown"}`,
      `Storage: ${health?.storage?.provider || "unknown"}`,
      `Socket.IO: ${socketConnected ? "Connected" : "Disconnected"}`,
      `Language: ${language}`,
      `Theme: ${theme} | Wallpaper: ${wallpaper}`,
      `Browser: ${typeof navigator !== "undefined" ? navigator.userAgent : "n/a"}`,
      "",
      "Description:",
      bugMessage.trim() || "(No details provided)",
    ].join("\n");
  };

  const handleCopyDiag = () => {
    navigator.clipboard?.writeText(buildDiagnosticText());
    setCopiedDiag(true);
    setTimeout(() => setCopiedDiag(false), 2000);
  };

  const handleSubmitBug = (e) => {
    e.preventDefault();
    if (!bugMessage.trim()) return;
    const newReport = {
      id: `bug-${Date.now()}`,
      category: bugCategory,
      message: bugMessage.trim(),
      createdAt: new Date().toISOString(),
    };
    const updated = [newReport, ...savedReports].slice(0, 20);
    setSavedReports(updated);
    try {
      localStorage.setItem("pc_bug_reports", JSON.stringify(updated));
    } catch {}
    setBugSubmitted(true);
    setBugMessage("");
    setTimeout(() => setBugSubmitted(false), 3500);
  };

  const handleDeleteReport = (id) => {
    const updated = savedReports.filter((r) => r.id !== id);
    setSavedReports(updated);
    try {
      localStorage.setItem("pc_bug_reports", JSON.stringify(updated));
    } catch {}
  };

  const handleClearReports = () => {
    setSavedReports([]);
    try {
      localStorage.removeItem("pc_bug_reports");
    } catch {}
  };

  const handleCopyReport = (report) => {
    const text = `[${report.category}] (${new Date(report.createdAt).toLocaleString()})\n${report.message}`;
    navigator.clipboard?.writeText(text);
    setCopiedReportId(report.id);
    setTimeout(() => setCopiedReportId(""), 1800);
  };

  const handleDownloadReports = () => {
    if (savedReports.length === 0) return;
    const blob = new Blob([JSON.stringify(savedReports, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "PulseChat_Saved_Reports.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const BackButton = () => (
    <button
      type="button"
      onClick={() => setSubView("overview")}
      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ef4444] hover:text-red-300 cursor-pointer"
    >
      <ChevronLeft className="w-4 h-4" />
      <span>Back to Help</span>
    </button>
  );

  // SUB-VIEW: Help Center & FAQs
  if (subView === "faq") {
    const filteredFaqs = FAQS.filter(
      (f) =>
        !faqQuery.trim() ||
        f.q.toLowerCase().includes(faqQuery.toLowerCase()) ||
        f.a.toLowerCase().includes(faqQuery.toLowerCase())
    );

    return (
      <div className="space-y-4 w-full max-w-full md:max-w-lg animate-in">
        <BackButton />
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">Help Center &amp; FAQs</h3>
          <p className="text-xs text-[#8696a0] mt-0.5">Quick answers for common PulseChat features</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            value={faqQuery}
            onChange={(e) => setFaqQuery(e.target.value)}
            placeholder="Search help articles..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#081422] border border-[#172b45] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D9232E]"
          />
        </div>

        <div className="space-y-2">
          {filteredFaqs.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] text-center text-xs text-slate-400">
              No matching FAQs found.
            </div>
          ) : (
            filteredFaqs.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl bg-[#0d1d31] border border-[#172b45] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-2 px-3.5 py-3 text-left text-xs font-medium text-white hover:bg-[#172b45]/60 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-[#ef4444]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-3.5 pb-3 pt-1 text-[11.5px] text-slate-300 leading-relaxed border-t border-white/5">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // SUB-VIEW: Terms & Privacy Policy
  if (subView === "terms") {
    return (
      <div className="space-y-4 w-full max-w-full md:max-w-lg animate-in">
        <BackButton />
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">Terms &amp; Privacy Policy</h3>
          <p className="text-xs text-[#8696a0] mt-0.5">Effective December 2026 • PulseChat</p>
        </div>

        <div className="p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-3.5 text-xs text-slate-300 leading-relaxed">
          <div>
            <h4 className="font-semibold text-white mb-1">1. Data We Store</h4>
            <p>
              PulseChat stores your display name, unique username, email, hashed password, optional hashed 6-digit PIN, privacy preferences, conversations, and messages in MongoDB. Passwords and PINs are hashed with bcrypt and never returned by APIs.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-1">2. Media Uploads</h4>
            <p>
              Shared photos, videos, audio, and documents are validated for type and size (up to 15 MB) and stored on Cloudinary (when configured) or local server disk.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-1">3. Your Controls</h4>
            <p>
              You can export a verified JSON copy of your account data or permanently delete your account (including sent messages and group memberships) at any time from Settings → Account.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-1">4. Acceptable Use</h4>
            <p>
              Do not use PulseChat to send spam, malware, or abusive content. Rate limiting and security filters automatically protect all users.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // SUB-VIEW: Licenses & Third-Party Notices
  if (subView === "licenses") {
    return (
      <div className="space-y-4 w-full max-w-full md:max-w-lg animate-in">
        <BackButton />
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">
            Licenses &amp; Third-Party Notices
          </h3>
          <p className="text-xs text-[#8696a0] mt-0.5">Open-source packages powering PulseChat</p>
        </div>

        <div className="rounded-xl bg-[#0d1d31] border border-[#172b45] divide-y divide-[#172b45]">
          {LICENSES.map((pkg) => (
            <div key={pkg.name} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
              <div className="min-w-0">
                <div className="font-semibold text-white">
                  {pkg.name} <span className="text-slate-400 font-normal">({pkg.version})</span>
                </div>
                <div className="text-[11px] text-slate-400 truncate">{pkg.role}</div>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#081422] border border-white/12 text-[10px] font-mono text-[#ef4444] flex-shrink-0">
                {pkg.license}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // SUB-VIEW: Report a Bug / Feedback
  if (subView === "bug") {
    return (
      <form onSubmit={handleSubmitBug} className="space-y-4 w-full max-w-full md:max-w-lg animate-in">
        <BackButton />
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">Report a bug / Feedback</h3>
          <p className="text-xs text-[#8696a0] mt-0.5">
            Save a report locally or copy diagnostics to share with the developer
          </p>
        </div>

        {bugSubmitted && (
          <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Feedback saved! You can also copy the diagnostic snapshot below.</span>
          </div>
        )}

        <div className="p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
            <select
              value={bugCategory}
              onChange={(e) => setBugCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#081422] border border-[#172b45] text-xs text-white focus:outline-none focus:border-[#D9232E] cursor-pointer"
            >
              <option value="UI / Design">UI / Design</option>
              <option value="Messaging / Chat">Messaging / Chat</option>
              <option value="Calls / Audio / Video">Calls / Audio / Video</option>
              <option value="Uploads / Media">Uploads / Media</option>
              <option value="Account / Privacy">Account / Privacy</option>
              <option value="Feature Request">Feature Request</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Details</label>
            <textarea
              value={bugMessage}
              onChange={(e) => setBugMessage(e.target.value)}
              rows={4}
              placeholder="Describe what happened or what you'd like improved..."
              className="w-full px-3 py-2 rounded-lg bg-[#081422] border border-[#172b45] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D9232E]"
              required
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              className="px-4 py-2 rounded-full pc-btn-red text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Save Report</span>
            </button>

            <button
              type="button"
              onClick={handleCopyDiag}
              className="px-4 py-2 rounded-full bg-white/8 hover:bg-white/14 border border-white/15 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              {copiedDiag ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Diagnostics</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Saved Reports Viewer */}
        <div className="p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h4 className="text-xs font-semibold text-white">
                Saved Reports ({savedReports.length})
              </h4>
              <p className="text-[10.5px] text-slate-400">
                Stored in browser localStorage (<code className="text-slate-300">pc_bug_reports</code>)
              </p>
            </div>
            {savedReports.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadReports}
                  className="px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/14 border border-white/12 text-[11px] text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearReports}
                  className="px-2.5 py-1 rounded-lg bg-[#3b0d14]/70 hover:bg-[#D9232E] border border-[#D9232E]/40 text-[11px] text-red-200 hover:text-white cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {savedReports.length === 0 ? (
            <div className="p-4 rounded-lg bg-[#081422] border border-[#172b45] text-center text-[11px] text-slate-400">
              No reports saved yet. Submit the form above to see it here.
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {savedReports.map((r) => (
                <div
                  key={r.id}
                  className="p-3 rounded-lg bg-[#081422] border border-[#172b45] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#3b0d14]/80 border border-[#D9232E]/40 text-[10px] font-semibold text-red-200">
                      {r.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400">
                        {new Date(r.createdAt).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyReport(r)}
                        title="Copy report"
                        className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                      >
                        {copiedReportId === r.id ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReport(r.id)}
                        title="Delete report"
                        className="p-1 rounded hover:bg-[#D9232E]/20 text-slate-400 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
                    {r.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </form>
    );
  }

  // OVERVIEW
  return (
    <div className="space-y-4 w-full max-w-full md:max-w-lg">
      <div>
        <h3 className="text-base sm:text-lg font-semibold text-white">Help</h3>
        <p className="text-xs text-[#8696a0] mt-0.5">
          About PulseChat, live system status, FAQs, and licenses
        </p>
      </div>

      {/* App Identity Card */}
      <div className="p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#D9232E]/15 border border-[#D9232E]/45 flex items-center justify-center">
              <SpiderEmblem className="w-5 h-5 text-[#D9232E]" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                Pulse<span className="text-[#D9232E]">Chat</span> Desktop &amp; Web
              </div>
              <div className="text-[11px] text-slate-400">Made by Shamshad Khan</div>
            </div>
          </div>
          <span className="text-[10px] text-slate-300 bg-[#081422] px-2.5 py-0.5 rounded-full border border-[#172b45] font-mono">
            v2.25.0
          </span>
        </div>

        {/* Live System Diagnostics */}
        <div className="p-3 rounded-lg bg-[#081422] border border-[#172b45] space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-semibold text-white text-[11px]">
              <Activity className="w-3.5 h-3.5 text-[#ef4444]" />
              Live System Status
            </span>
            <button
              type="button"
              onClick={checkHealth}
              disabled={checkingHealth}
              className="text-[10px] text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${checkingHealth ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-md">
              <span className="text-slate-400">Database</span>
              <span className={health?.database?.status === "connected" ? "text-emerald-400 font-medium" : "text-red-400 font-medium"}>
                {health ? health.database?.status || "offline" : "..."}
              </span>
            </div>
            <div className="flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-md">
              <span className="text-slate-400">Socket.IO</span>
              <span className={socketConnected ? "text-emerald-400 font-medium" : "text-amber-400 font-medium"}>
                {socketConnected ? "connected" : "offline"}
              </span>
            </div>
            <div className="flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-md">
              <span className="text-slate-400">Storage</span>
              <span className="text-white font-medium capitalize">
                {health?.storage?.provider || "..."}
              </span>
            </div>
            <div className="flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-md">
              <span className="text-slate-400">API</span>
              <span className={health?.ok ? "text-emerald-400 font-medium" : "text-red-400 font-medium"}>
                {health ? (health.ok ? "online" : "error") : "..."}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Help Menu Buttons */}
      <div className="space-y-2">
        {[
          {
            id: "faq",
            label: "Help Center & FAQs",
            desc: "Search guides for accounts, themes, uploads & privacy",
            icon: HelpCircle,
          },
          {
            id: "terms",
            label: "Terms & Privacy Policy",
            desc: "How PulseChat handles and protects your data",
            icon: FileText,
          },
          {
            id: "licenses",
            label: "Licenses & Third-Party Notices",
            desc: "Open-source libraries powering this app",
            icon: Scale,
          },
          {
            id: "bug",
            label: "Report a bug / Send feedback",
            desc: "Save a report or copy live diagnostic info",
            icon: Bug,
          },
        ].map((item) => {
          const IconComp = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubView(item.id)}
              className="w-full text-left p-3.5 rounded-xl bg-[#0d1d31] border border-[#172b45] hover:bg-[#172b45] hover:border-[#D9232E]/50 flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <IconComp className="w-4 h-4 text-[#ef4444] flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-medium text-white">{item.label}</div>
                  <div className="text-[11px] text-[#8696a0] truncate mt-0.5">{item.desc}</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8696a0] flex-shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
