"use client";

import { useState, useEffect } from "react";

export default function LiveClock({ showSeconds = true, className = "" }) {
  const [time, setTime] = useState(null);

  useEffect(() => {
    setTime(new Date());
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const isHidden = className.includes("hidden");
  const displayClass = isHidden ? "" : "inline-flex";

  if (!time) {
    return (
      <div className={`${displayClass} items-center gap-1.5 px-3 py-1 rounded-full bg-[#081422]/75 backdrop-blur-md border border-white/20 text-xs text-slate-300 ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-white/80" />
        <span className="font-mono">--:--:--</span>
      </div>
    );
  }

  const timeString = time.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: showSeconds ? "2-digit" : undefined,
  });

  const dateString = time.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div
      title={`Live System Time: ${time.toLocaleDateString()} ${timeString}`}
      className={`${displayClass} items-center gap-2 px-3.5 py-1 rounded-full bg-[#081422]/75 backdrop-blur-md border border-white/22 text-slate-200 text-xs shadow-xs select-none group transition-all hover:border-[#D9232E]/60 ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse flex-shrink-0" />
      <span className="font-mono font-medium tracking-tight text-white whitespace-nowrap">
        {timeString}
      </span>
      <span className="hidden xl:inline text-slate-400">•</span>
      <span className="hidden xl:inline text-[11px] text-slate-300 whitespace-nowrap">
        {dateString}
      </span>
    </div>
  );
}
