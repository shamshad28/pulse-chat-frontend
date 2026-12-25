"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "../../services/authService";
import { getAvatarColor, getInitials } from "../../lib/utils";
import SpiderEmblem from "../../components/ui/SpiderEmblem";
import { ChevronLeft, Mail, AtSign, User } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await getCurrentUser();
        setUser(data.user || data);
      } catch (error) {
        console.error("Failed to load profile:", error);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  if (loading) {
    return (
      <main className="relative flex flex-col min-h-screen items-center justify-center bg-[#081422] text-slate-200 overflow-hidden">
        <SpiderEmblem className="w-12 h-12 text-[#D9232E] mb-4" glow />
        <h1 className="text-xl font-bold text-white mb-4">
          Pulse<span className="text-[#D9232E]">Chat</span>
        </h1>
        <div className="w-48 h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#A0121E] to-[#D9232E] animate-pulsechat-progress" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#081422] text-slate-400">
        <p className="text-sm">Unable to load profile.</p>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen bg-[#081422] text-slate-100 p-6 flex items-center justify-center font-sans overflow-hidden">
      <div className="absolute inset-0 spider-chat-wallpaper pointer-events-none" />
      <div className="relative z-10 w-full max-w-lg rounded-3xl bg-[#081422]/85 backdrop-blur-xl border border-white/15 p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/chat"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors p-2 -ml-2 rounded-xl hover:bg-white/10"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Chat</span>
          </Link>
          <span className="text-xs text-slate-400 font-mono">ID: {user._id?.slice(-6)}</span>
        </div>

        <div className="flex flex-col items-center mb-8">
          <div className="relative">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-24 h-24 rounded-full object-cover ring-4 ring-[#D9232E]/50"
              />
            ) : (
              <div
                className={`w-24 h-24 rounded-full bg-gradient-to-tr ${getAvatarColor(
                  user._id || "me"
                )} flex items-center justify-center text-white text-3xl font-bold shadow-xl ring-4 ring-[#D9232E]/50`}
              >
                {getInitials(user.name)}
              </div>
            )}
            <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-[#25d366] border-2 border-[#081422]" />
          </div>

          <h1 className="mt-4 text-xl font-bold text-white">{user.name}</h1>
          <p className="text-xs text-slate-400">@{user.username}</p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/6 border border-white/10">
            <User className="w-5 h-5 text-[#ef4444]" />
            <div>
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Full Name</p>
              <p className="text-sm font-medium text-white">{user.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/6 border border-white/10">
            <AtSign className="w-5 h-5 text-[#ef4444]" />
            <div>
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Username</p>
              <p className="text-sm font-medium text-white">@{user.username}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/6 border border-white/10">
            <Mail className="w-5 h-5 text-[#ef4444]" />
            <div>
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Email</p>
              <p className="text-sm font-medium text-white">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-white/10 flex justify-end">
          <Link
            href="/chat"
            className="px-6 py-2.5 rounded-full pc-btn-red text-white text-xs font-semibold transition-all"
          >
            Open Chat
          </Link>
        </div>
      </div>
    </main>
  );
}
