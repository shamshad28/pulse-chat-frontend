"use client";

import { useState } from "react";
import { Minus, Square, X } from "lucide-react";
import SpiderEmblem from "../ui/SpiderEmblem";

export default function WhatsAppTitleBar() {
  const [isMaximized, setIsMaximized] = useState(false);

  const handleMinimize = () => {
    // Simulated desktop minimize
  };

  const handleMaximize = () => {
    setIsMaximized(!isMaximized);
  };

  const handleClose = () => {
    // Simulated desktop close
  };

  return (
    <div className="h-[38px] min-h-[38px] bg-[#081422]/90 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-3.5 select-none z-50 text-slate-300">
      {/* Left: Spider Emblem + PulseChat Brand Title */}
      <div className="flex items-center gap-2.5">
        <div className="w-6 h-6 rounded-full bg-[#D9232E]/15 border border-[#D9232E]/50 flex items-center justify-center">
          <SpiderEmblem className="w-4 h-4 text-[#D9232E]" />
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-bold text-white tracking-tight">
            Pulse<span className="text-[#D9232E]">Chat</span>
          </span>
          <span className="text-[10px] text-slate-300 font-normal hidden sm:inline-flex items-center gap-1 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/12">
            Made by <span className="text-[#ef4444] font-medium">Shamshad Khan</span>
          </span>
        </div>
      </div>

      {/* Right: Windows Desktop Window Controls */}
      <div className="flex items-center -mr-3.5 h-full">
        <button
          type="button"
          onClick={handleMinimize}
          title="Minimize"
          className="w-11 h-[38px] flex items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleMaximize}
          title={isMaximized ? "Restore" : "Maximize"}
          className="w-11 h-[38px] flex items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
        >
          <Square className="w-3 h-3" />
        </button>
        <button
          type="button"
          onClick={handleClose}
          title="Close"
          className="w-11 h-[38px] flex items-center justify-center text-slate-400 hover:bg-[#D9232E] hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
