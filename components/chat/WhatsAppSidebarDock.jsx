"use client";

import {
  MessageSquare,
  Phone,
  CircleDot,
  Radio,
  Users,
  Archive,
  Star,
  Settings,
} from "lucide-react";
import { getInitials } from "../../lib/utils";
import { useTranslation } from "../../store/languageStore";

export default function WhatsAppSidebarDock({
  activeView = "chats", // 'chats' | 'calls' | 'status' | 'channels' | 'communities' | 'archived' | 'meta-ai'
  onSelectView,
  onOpenSettings,
  onOpenProfile,
  currentUser,
  unreadChatsCount = 0,
  missedCallsCount = 0,
  showMobileBar = true,
}) {
  const { t } = useTranslation();
  const activeDesktopCls =
    "bg-gradient-to-br from-[#A0121E] to-[#D9232E] text-white shadow-[0_0_16px_rgba(217,35,46,0.45)]";
  const idleDesktopCls =
    "text-slate-400 hover:bg-white/10 hover:text-white";

  return (
    <>
      {/* 1. Desktop Left Dock Bar */}
      <div className="hidden md:flex w-[58px] min-w-[58px] h-full bg-[#081422]/85 backdrop-blur-xl border-r border-white/10 flex-col justify-between items-center py-3 select-none z-20 flex-shrink-0">
        {/* Top Group: Main Navigation Icons */}
        <div className="flex flex-col items-center gap-1.5 w-full">
          {/* Chats Icon */}
          <button
            type="button"
            onClick={() => onSelectView("chats")}
            title="Chats"
            className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeView === "chats" ? activeDesktopCls : idleDesktopCls
            }`}
          >
            <MessageSquare className="w-5 h-5 fill-current" />
            {unreadChatsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#D9232E] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-[#081422] shadow-xs">
                {unreadChatsCount > 99 ? "99+" : unreadChatsCount}
              </span>
            )}
          </button>

          {/* Calls Icon */}
          <button
            type="button"
            onClick={() => onSelectView("calls")}
            title="Calls"
            className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeView === "calls" ? activeDesktopCls : idleDesktopCls
            }`}
          >
            <Phone className="w-5 h-5" />
            {missedCallsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-[18px] h-[18px] bg-[#D9232E] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-[#081422] shadow-xs">
                {missedCallsCount}
              </span>
            )}
          </button>

          {/* Status Icon */}
          <button
            type="button"
            onClick={() => onSelectView("status")}
            title="Status"
            className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeView === "status" ? activeDesktopCls : idleDesktopCls
            }`}
          >
            <CircleDot className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D9232E]" />
          </button>

          {/* Channels Icon */}
          <button
            type="button"
            onClick={() => onSelectView("channels")}
            title="Channels"
            className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeView === "channels" ? activeDesktopCls : idleDesktopCls
            }`}
          >
            <Radio className="w-5 h-5" />
          </button>

          {/* Communities Icon */}
          <button
            type="button"
            onClick={() => onSelectView("communities")}
            title="Communities"
            className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeView === "communities" ? activeDesktopCls : idleDesktopCls
            }`}
          >
            <Users className="w-5 h-5" />
          </button>

          {/* Archived Icon */}
          <button
            type="button"
            onClick={() => onSelectView("archived")}
            title="Archived"
            className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeView === "archived" ? activeDesktopCls : idleDesktopCls
            }`}
          >
            <Archive className="w-5 h-5" />
          </button>

          {/* Meta AI Icon */}
          <button
            type="button"
            onClick={() => onSelectView("meta-ai")}
            title="Ask AI Assistant"
            className={`group relative w-10 h-10 rounded-xl flex items-center justify-center transition-all mt-1 ${
              activeView === "meta-ai"
                ? "ring-2 ring-[#D9232E] bg-[#A0121E]/25"
                : "hover:scale-105"
            }`}
          >
            <div className="w-7 h-7 rounded-full p-[2px] bg-gradient-to-tr from-[#A0121E] via-[#D9232E] to-blue-400 group-hover:rotate-45 transition-transform duration-300 shadow-[0_0_12px_rgba(217,35,46,0.45)]">
              <div className="w-full h-full rounded-full bg-[#081422] flex items-center justify-center">
                <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#D9232E] to-blue-400 animate-pulse" />
              </div>
            </div>
          </button>
        </div>

        {/* Bottom Group: Starred, Settings, Profile */}
        <div className="flex flex-col items-center gap-2 w-full">
          <button
            type="button"
            onClick={() => onSelectView("starred")}
            title="Starred messages"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeView === "starred" ? activeDesktopCls : idleDesktopCls
            }`}
          >
            <Star className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Settings"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white transition-all"
          >
            <Settings className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            title={currentUser?.name || "Profile"}
            className="relative w-8 h-8 rounded-full overflow-hidden ring-1 ring-white/20 hover:ring-2 hover:ring-[#D9232E] transition-all"
          >
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name || "User"}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center text-white font-semibold text-xs">
                {getInitials(currentUser?.name || "Shamshad Khan")}
              </div>
            )}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#25d366] border border-[#081422]" />
          </button>
        </div>
      </div>

      {/* 2. Mobile Responsive Bottom Navigation Bar */}
      {showMobileBar && (
        <nav
          aria-label="Mobile Navigation"
          className="flex md:hidden fixed bottom-0 left-0 right-0 h-[58px] bg-[#081422]/92 backdrop-blur-xl border-t border-white/12 items-center justify-around px-2 z-30 select-none shadow-[0_-4px_20px_rgba(0,0,0,0.5)]"
        >
          {/* Chats */}
          <button
            type="button"
            onClick={() => onSelectView("chats")}
            className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeView === "chats"
                ? "text-[#ef4444]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <div className="relative">
              <MessageSquare className="w-5 h-5 fill-current" />
              {unreadChatsCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 bg-[#D9232E] text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-xs">
                  {unreadChatsCount > 99 ? "99+" : unreadChatsCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium mt-0.5">{t("chats")}</span>
          </button>

          {/* Status */}
          <button
            type="button"
            onClick={() => onSelectView("status")}
            className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeView === "status"
                ? "text-[#ef4444]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <div className="relative">
              <CircleDot className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-[#D9232E]" />
            </div>
            <span className="text-[10px] font-medium mt-0.5">{t("updates")}</span>
          </button>

          {/* Communities */}
          <button
            type="button"
            onClick={() => onSelectView("communities")}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeView === "communities"
                ? "text-[#ef4444]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-medium mt-0.5">{t("communities")}</span>
          </button>

          {/* Calls */}
          <button
            type="button"
            onClick={() => onSelectView("calls")}
            className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeView === "calls"
                ? "text-[#ef4444]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <div className="relative">
              <Phone className="w-5 h-5" />
              {missedCallsCount > 0 && (
                <span className="absolute -top-1.5 -right-2 w-4 h-4 bg-[#D9232E] text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-xs">
                  {missedCallsCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium mt-0.5">{t("calls")}</span>
          </button>

          {/* AI */}
          <button
            type="button"
            onClick={() => onSelectView("meta-ai")}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeView === "meta-ai"
                ? "text-[#ef4444]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <div className="w-5 h-5 rounded-full p-[1px] bg-gradient-to-tr from-[#A0121E] via-[#D9232E] to-blue-400">
              <div className="w-full h-full rounded-full bg-[#081422] flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-gradient-to-br from-[#D9232E] to-blue-400" />
              </div>
            </div>
            <span className="text-[10px] font-medium mt-0.5">AI</span>
          </button>

          {/* Settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all text-slate-400 hover:text-white"
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] font-medium mt-0.5">{t("settings")}</span>
          </button>
        </nav>
      )}
    </>
  );
}
