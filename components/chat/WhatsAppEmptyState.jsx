"use client";

import { FileText, UserPlus, Lock } from "lucide-react";
import SpiderEmblem from "../ui/SpiderEmblem";
import { useTranslation } from "../../store/languageStore";

export default function WhatsAppEmptyState({
  onSendDocument,
  onAddContact,
  onAskMetaAI,
}) {
  const { t } = useTranslation();
  return (
    <div className="flex-1 flex flex-col items-center justify-center h-full spider-chat-wallpaper text-[#f1f5f9] select-none p-6 relative">
      {/* Centered Glass Container */}
      <div className="relative z-10 flex flex-col items-center max-w-md w-full px-8 py-10 rounded-3xl bg-[#081422]/75 backdrop-blur-xl border border-white/14 shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
        {/* Spider Emblem Header */}
        <div className="w-16 h-16 rounded-full bg-[#081422]/90 border border-[#D9232E]/45 flex items-center justify-center mb-4 shadow-[0_0_28px_rgba(217,35,46,0.3)]">
          <SpiderEmblem className="w-9 h-9 text-[#D9232E]" glow />
        </div>
        <h2 className="text-xl font-bold text-white tracking-tight mb-1">
          Pulse<span className="text-[#D9232E]">Chat</span>
        </h2>
        <p className="text-xs text-slate-400 text-center mb-8">
          {t("emptySubtitle")}
        </p>

        {/* Center 3 Action Buttons */}
        <div className="flex items-center justify-center gap-6 sm:gap-8">
          {/* 1. Send Document */}
          <button
            type="button"
            onClick={onSendDocument}
            className="group flex flex-col items-center gap-2.5 transition-transform active:scale-95 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-full bg-white/8 group-hover:bg-gradient-to-br group-hover:from-[#A0121E] group-hover:to-[#D9232E] border border-white/14 group-hover:border-[#D9232E] flex items-center justify-center text-slate-200 group-hover:text-white transition-all shadow-md">
              <FileText className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-slate-300 group-hover:text-white transition-colors">
              {t("sendDocument")}
            </span>
          </button>

          {/* 2. Add Contact */}
          <button
            type="button"
            onClick={onAddContact}
            className="group flex flex-col items-center gap-2.5 transition-transform active:scale-95 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-full bg-white/8 group-hover:bg-gradient-to-br group-hover:from-[#A0121E] group-hover:to-[#D9232E] border border-white/14 group-hover:border-[#D9232E] flex items-center justify-center text-slate-200 group-hover:text-white transition-all shadow-md">
              <UserPlus className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-slate-300 group-hover:text-white transition-colors">
              {t("addContact")}
            </span>
          </button>

          {/* 3. Ask AI */}
          <button
            type="button"
            onClick={onAskMetaAI}
            className="group flex flex-col items-center gap-2.5 transition-transform active:scale-95 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-full p-[2.5px] bg-gradient-to-tr from-[#A0121E] via-[#D9232E] to-blue-400 group-hover:scale-105 transition-all shadow-[0_0_20px_rgba(217,35,46,0.4)]">
              <div className="w-full h-full rounded-full bg-[#081422] flex items-center justify-center">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#D9232E] to-blue-400 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#081422]" />
                </div>
              </div>
            </div>
            <span className="text-xs font-medium text-slate-300 group-hover:text-[#ef4444] transition-colors">
              {t("askAI")}
            </span>
          </button>
        </div>
      </div>

      {/* Subtle End-to-end encryption & Creator attribution note at bottom */}
      <div className="relative z-10 mt-6 flex flex-col items-center gap-1.5 text-xs text-slate-300/80 text-center">
        <div className="flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-[#ef4444]" />
          <span>{t("encrypted")}</span>
        </div>
        <div className="text-[11px] text-slate-400 font-medium tracking-wide">
          Made with <span className="text-[#D9232E]">❤️</span> by{" "}
          <span className="text-[#ef4444] font-semibold">Shamshad Khan</span>
        </div>
      </div>
    </div>
  );
}
