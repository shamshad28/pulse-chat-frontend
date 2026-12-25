"use client";

import { use } from "react";
import useAuth from "../../../hooks/useAuth";
import ChatLayout from "../../../components/chat/chatLayout";
import SpiderEmblem from "../../../components/ui/SpiderEmblem";

export default function ConversationPage({ params }) {
  const unwrappedParams = use(params);
  const { user, loading } = useAuth(true);

  if (loading || !user) {
    return (
      <div className="relative flex flex-col h-screen w-screen items-center justify-center bg-[#081422] text-[#f1f5f9] overflow-hidden select-none">
        <div className="absolute inset-0 spider-rain-bg opacity-35 blur-sm scale-105 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(160,18,30,0.16),transparent_55%)] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center px-6">
          <div className="w-20 h-20 rounded-full bg-[#081422]/85 border border-[#D9232E]/40 flex items-center justify-center mb-5 shadow-[0_0_40px_rgba(217,35,46,0.3)] backdrop-blur-md">
            <SpiderEmblem className="w-12 h-12 text-[#D9232E]" glow />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Pulse<span className="text-[#D9232E]">Chat</span>
          </h1>
          <div className="w-56 h-1.5 mt-6 rounded-full bg-white/10 overflow-hidden border border-white/10">
            <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#A0121E] via-[#D9232E] to-[#ff4d58] shadow-[0_0_12px_rgba(217,35,46,0.7)] animate-pulsechat-progress" />
          </div>
        </div>
      </div>
    );
  }

  return <ChatLayout initialConversationId={unwrappedParams.conversationId} />;
}
