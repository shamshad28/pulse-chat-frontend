"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import ConversationItem from "./ConversationItem";
import useChatStore from "../../store/chatStore";
import useAuthStore from "../../store/authStore";
import {
  Search,
  Plus,
  MoreVertical,
  ChevronDown,
  Loader2,
  Users,
  Settings,
  Star,
  LogOut,
  X,
} from "lucide-react";

export default function ConversationList({
  onSelectConversation,
  onOpenNewChat,
  onOpenNewGroup,
  onOpenSettings,
  onOpenMetaAI,
  onLogout,
  onDeleteConversation,
  onClearConversation,
}) {
  const [filterQuery, setFilterQuery] = useState("");
  const [activePill, setActivePill] = useState("all"); // 'all' | 'unread' | 'favourites'
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuRef = useRef(null);

  const conversations = useChatStore((state) => state.conversations);
  const activeConversation = useChatStore((state) => state.activeConversation);
  const loadingConversations = useChatStore((state) => state.loadingConversations);
  const currentUser = useAuthStore((state) => state.user);

  // Close 3-dots menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Count how many conversations actually have unread messages
  const totalUnreadConversations = useMemo(() => {
    return (conversations || []).filter((c) => (Number(c.unreadCount) || 0) > 0).length;
  }, [conversations]);

  // Filter and sort conversations
  const filteredConversations = useMemo(() => {
    let list = [...(conversations || [])];

    // Filter by Pill
    if (activePill === "unread") {
      list = list.filter((conv) => (Number(conv.unreadCount) || 0) > 0);
    } else if (activePill === "favourites") {
      list = list.filter((conv) => conv.isPinned || conv.isFavourite);
    }

    // Filter by Query
    if (filterQuery.trim()) {
      const q = filterQuery.toLowerCase();
      list = list.filter((conv) => {
        if (conv.name?.toLowerCase().includes(q)) return true;
        return (conv.members || []).some(
          (m) =>
            m.name?.toLowerCase().includes(q) ||
            m.username?.toLowerCase().includes(q)
        );
      });
    }

    // Sort: Pinned first, then by latest message / update
    list.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
    });

    return list;
  }, [conversations, activePill, filterQuery]);

  return (
    <div className="flex flex-col h-full bg-[#081422]/85 backdrop-blur-xl text-[#f1f5f9] select-none">
      {/* Top Header: Title "Chats", 3-Dots Menu, Suit Red "+" New Chat Button */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2.5">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Chats
        </h1>

        <div className="flex items-center gap-1.5 relative">
          {/* 3-dots Menu Button */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              title="Menu"
              className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {/* Dark Navy Glass Context Dropdown Menu */}
            {isMenuOpen && (
              <div className="absolute right-0 top-10 w-48 py-1.5 rounded-xl bg-[#081422]/95 backdrop-blur-xl border border-white/15 shadow-2xl z-50 text-xs text-slate-200 animate-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onOpenNewGroup();
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-white/10 hover:text-white flex items-center gap-2.5"
                >
                  <Users className="w-4 h-4 text-slate-400" />
                  <span>New group</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onOpenSettings();
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-white/10 hover:text-white flex items-center gap-2.5"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setActivePill("favourites");
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-white/10 hover:text-white flex items-center gap-2.5"
                >
                  <Star className="w-4 h-4 text-slate-400" />
                  <span>Starred messages</span>
                </button>
                <div className="border-t border-white/10 my-1" />
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full px-4 py-2.5 text-left text-red-400 hover:bg-[#D9232E]/15 flex items-center gap-2.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>

          {/* New Chat Button: Suit Red Circle with White Plus */}
          <button
            type="button"
            onClick={onOpenNewChat}
            title="New chat"
            className="w-8 h-8 rounded-full bg-gradient-to-br from-[#A0121E] to-[#D9232E] hover:from-[#b81523] hover:to-[#e52e3a] text-white flex items-center justify-center shadow-[0_0_16px_rgba(217,35,46,0.45)] active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Search Input Box */}
      <div className="px-3.5 py-1.5">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Search or start a new chat"
            className="w-full pl-10 pr-8 py-2 rounded-xl bg-white/8 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#D9232E]/80 transition-all border border-white/10 focus:border-[#D9232E]/60"
          />
          {filterQuery && (
            <button
              type="button"
              onClick={() => setFilterQuery("")}
              className="absolute right-2.5 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Pills: Red Highlight on Active */}
      <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-white/10 overflow-x-auto no-scrollbar">
        {/* All Pill */}
        <button
          type="button"
          onClick={() => setActivePill("all")}
          className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activePill === "all"
              ? "bg-gradient-to-r from-[#A0121E] to-[#D9232E] text-white shadow-[0_0_12px_rgba(217,35,46,0.4)]"
              : "bg-white/8 text-slate-300 border border-white/10 hover:text-white hover:bg-white/12"
          }`}
        >
          All
        </button>

        {/* Unread Pill */}
        <button
          type="button"
          onClick={() => setActivePill(activePill === "unread" ? "all" : "unread")}
          className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
            activePill === "unread"
              ? "bg-gradient-to-r from-[#A0121E] to-[#D9232E] text-white shadow-[0_0_12px_rgba(217,35,46,0.4)]"
              : "bg-white/8 text-slate-300 border border-white/10 hover:text-white hover:bg-white/12"
          }`}
        >
          <span>Unread</span>
          {totalUnreadConversations > 0 && (
            <span
              className={`text-[11px] font-bold px-1.5 py-0.2 rounded-full ${
                activePill === "unread"
                  ? "bg-white/20 text-white"
                  : "bg-[#D9232E]/25 text-red-300"
              }`}
            >
              {totalUnreadConversations}
            </span>
          )}
        </button>

        {/* Favourites Pill */}
        <button
          type="button"
          onClick={() => setActivePill(activePill === "favourites" ? "all" : "favourites")}
          className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
            activePill === "favourites"
              ? "bg-gradient-to-r from-[#A0121E] to-[#D9232E] text-white shadow-[0_0_12px_rgba(217,35,46,0.4)]"
              : "bg-white/8 text-slate-300 border border-white/10 hover:text-white hover:bg-white/12"
          }`}
        >
          Favourites
        </button>

        {/* Dropdown / Filter Chevron */}
        <button
          type="button"
          title="More filters"
          className="p-1.5 rounded-full bg-white/8 text-slate-400 hover:text-white hover:bg-white/12 transition-colors ml-auto"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Conversation Items List */}
      <div className="flex-1 overflow-y-auto px-2 py-1.5 space-y-1">
        {loadingConversations ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#D9232E]">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-xs text-slate-400 mt-2">Loading chats...</span>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="py-16 px-4 text-center text-slate-400">
            <div className="w-12 h-12 rounded-full bg-white/8 border border-white/10 flex items-center justify-center mx-auto mb-3 text-xl">
              💬
            </div>
            <p className="text-sm font-semibold text-white">No chats found</p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
              {filterQuery ? "Try searching another contact or message" : "Click '+' to start a new chat with another user or admin!"}
            </p>
            <button
              type="button"
              onClick={onOpenNewChat}
              className="mt-4 px-5 py-2 rounded-full bg-gradient-to-r from-[#A0121E] to-[#D9232E] hover:from-[#b81523] hover:to-[#e52e3a] text-white text-xs font-semibold shadow-[0_6px_18px_rgba(217,35,46,0.35)] transition-all active:scale-95 cursor-pointer"
            >
              Start a Chat
            </button>
          </div>
        ) : (
          filteredConversations.map((conversation, idx) => (
            <ConversationItem
              key={`${conversation._id || idx}`}
              conversation={conversation}
              isSelected={activeConversation?._id === conversation._id}
              onClick={() => onSelectConversation(conversation)}
              onDelete={onDeleteConversation}
              onClear={onClearConversation}
            />
          ))
        )}
      </div>
    </div>
  );
}
