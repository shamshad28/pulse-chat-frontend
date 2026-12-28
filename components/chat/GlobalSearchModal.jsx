"use client";

import { useState, useEffect } from "react";
import { searchMessages } from "../../services/messageService";
import { formatConversationDate } from "../../lib/utils";
import { X, Search, Loader2, CornerDownRight } from "lucide-react";

export default function GlobalSearchModal({
  isOpen,
  onClose,
  activeConversationId,
  onSelectMessageResult,
}) {
  const [query, setQuery] = useState("");
  const [onlyCurrentChat, setOnlyCurrentChat] = useState(false);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !query.trim()) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await searchMessages(
          query.trim(),
          onlyCurrentChat ? activeConversationId : null
        );
        setResults(res.messages || []);
      } catch (err) {
        console.error("Search messages error:", err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [isOpen, query, onlyCurrentChat, activeConversationId]);

  const visibleResults = query.trim() ? results : [];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl rounded-2xl bg-[#081422]/92 backdrop-blur-xl border border-white/15 shadow-2xl overflow-hidden text-slate-100 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-[#0d1d31]/90 border-b border-white/10 text-white">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-[#D9232E]" />
            <h2 className="text-base font-semibold">Search Messages</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search input & Filter */}
        <div className="p-5 pb-3 space-y-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search words, phrases, or messages..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/6 border border-white/12 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#D9232E] focus:ring-1 focus:ring-[#D9232E]/70"
              autoFocus
            />
          </div>

          {activeConversationId && (
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyCurrentChat}
                onChange={(e) => setOnlyCurrentChat(e.target.checked)}
                className="rounded border-white/20 accent-[#D9232E]"
              />
              <span>Search only in this chat</span>
            </label>
          )}
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto px-5 pb-5 space-y-2">
          {loading ? (
            <div className="py-12 flex justify-center text-[#D9232E]">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : visibleResults.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              {query.trim()
                ? "No messages matching your search query."
                : "Type to search messages across your chats."}
            </div>
          ) : (
            visibleResults.map((msg, idx) => {
              const conv = msg.conversation;
              const convName =
                conv?.type === "group" ? conv.name : msg.sender?.name || "Chat";

              return (
                <div
                  key={`${msg._id}-${idx}`}
                  onClick={() => {
                    onSelectMessageResult(msg);
                    onClose();
                  }}
                  className="p-3.5 rounded-xl bg-white/6 hover:bg-[#A0121E]/25 border border-white/10 hover:border-[#D9232E]/50 cursor-pointer transition-all duration-150"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span className="font-semibold text-[#ef4444] truncate max-w-[200px]">
                      {convName}
                    </span>
                    <span>{formatConversationDate(msg.createdAt)}</span>
                  </div>

                  <p className="text-sm text-slate-100 line-clamp-2 leading-relaxed">
                    <span className="font-semibold text-slate-300 text-xs mr-1">
                      {msg.sender?.name}:
                    </span>
                    {msg.content}
                  </p>

                  <div className="flex items-center justify-end mt-2 text-[11px] text-[#ef4444] font-medium gap-1">
                    <span>Jump to message</span>
                    <CornerDownRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
