"use client";

import useCallStore from "../../store/callStore";
import { getAvatarColor, getInitials } from "../../lib/utils";
import { Phone, PhoneOff, Video } from "lucide-react";

export default function IncomingCallModal({ onAccept, onDecline }) {
  const callStatus = useCallStore((state) => state.callStatus);
  const callType = useCallStore((state) => state.callType);
  const activeCall = useCallStore((state) => state.activeCall);

  if (callStatus !== "incoming" || !activeCall) return null;

  const caller = activeCall.otherUser;
  const isVideo = callType === "video";
  const callerName = caller?.name || caller?.username || "Someone";
  const callerAvatar = caller?.avatar;
  const callerId = caller?._id || caller?.id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm rounded-3xl bg-[#081422]/92 backdrop-blur-xl border border-white/15 shadow-2xl overflow-hidden p-6 text-center text-slate-100">
        {/* Glowing Ambient Background */}
        <div className="absolute -top-20 -left-20 w-48 h-48 bg-[#D9232E]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* PulseChat Call Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D9232E]/15 border border-[#D9232E]/40 text-red-300 text-xs font-medium mb-6">
          {isVideo ? <Video className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
          <span>PulseChat {isVideo ? "Video" : "Voice"} Call</span>
        </div>

        {/* Caller Avatar with Pulsing Waves */}
        <div className="relative flex items-center justify-center mb-6">
          <div className="absolute w-28 h-28 rounded-full bg-[#D9232E]/20 animate-ping duration-1000" />
          <div className="absolute w-24 h-24 rounded-full bg-[#D9232E]/30 animate-pulse" />

          {callerAvatar ? (
            <img
              src={callerAvatar}
              alt={callerName}
              className="relative w-20 h-20 rounded-full object-cover ring-4 ring-[#D9232E]/70 shadow-xl"
            />
          ) : (
            <div
              className={`relative w-20 h-20 rounded-full bg-gradient-to-tr ${getAvatarColor(
                callerId
              )} flex items-center justify-center text-white font-bold text-2xl ring-4 ring-[#D9232E]/70 shadow-xl`}
            >
              {getInitials(callerName)}
            </div>
          )}
        </div>

        {/* Caller Info */}
        <h3 className="text-xl font-bold tracking-tight text-white">{callerName}</h3>
        {caller?.username && (
          <p className="text-xs text-slate-400 mt-0.5">@{caller.username}</p>
        )}
        <p className="text-xs text-[#ef4444] font-medium mt-2 animate-pulse">
          Incoming call...
        </p>

        {/* Action Buttons: Decline & Accept */}
        <div className="flex items-center justify-center gap-8 mt-8">
          {/* Decline Button */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={onDecline}
              title="Decline"
              className="w-14 h-14 rounded-full bg-gradient-to-br from-[#A0121E] to-[#D9232E] hover:from-[#b81523] hover:to-[#e52e3a] text-white flex items-center justify-center shadow-lg shadow-red-950/50 active:scale-95 transition-all cursor-pointer"
            >
              <PhoneOff className="w-6 h-6" />
            </button>
            <span className="text-[11px] text-slate-400 font-medium">Decline</span>
          </div>

          {/* Accept Button */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={onAccept}
              title="Accept"
              className="w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-950/40 active:scale-95 transition-all animate-bounce cursor-pointer"
            >
              {isVideo ? <Video className="w-6 h-6" /> : <Phone className="w-6 h-6" />}
            </button>
            <span className="text-[11px] text-emerald-400 font-medium">Accept</span>
          </div>
        </div>
      </div>
    </div>
  );
}
