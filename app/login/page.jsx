"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginUser } from "../../services/authService";
import useAuthStore from "../../store/authStore";
import SpiderEmblem from "../../components/ui/SpiderEmblem";
import { Lock, Mail, Loader2, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginUser(form);
      setUser(data.user);
      router.push("/chat");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen w-screen flex flex-col items-center justify-center p-4 bg-[#081422] text-[#f1f5f9] overflow-hidden font-sans">
      {/* Rainy Spider-Man blurred background */}
      <div className="absolute inset-0 spider-chat-wallpaper pointer-events-none" />
      <div className="absolute inset-0 bg-[#081422]/35 backdrop-blur-[2px] pointer-events-none" />

      {/* Brand Top Header */}
      <div className="relative z-10 flex items-center gap-3 mb-6 text-white select-none">
        <div className="w-12 h-12 rounded-full bg-[#081422]/85 border border-[#D9232E]/50 flex items-center justify-center shadow-[0_0_24px_rgba(217,35,46,0.35)] backdrop-blur-md">
          <SpiderEmblem className="w-7 h-7 text-[#D9232E]" glow />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-2xl font-bold tracking-tight text-white">
            Pulse<span className="text-[#D9232E]">Chat</span>
          </span>
          <span className="text-[11px] uppercase tracking-[0.2em] text-slate-300/80">
            Web Messenger
          </span>
        </div>
      </div>

      {/* Dark Navy Glass Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#081422]/80 border border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.65)] p-8 backdrop-blur-xl">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-white">Welcome Back</h1>
          <p className="text-xs text-slate-400 mt-1">
            Sign in to start messaging with real-time status and calls
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#A0121E]/25 border border-[#D9232E]/50 text-red-200 text-xs font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#D9232E] focus:ring-1 focus:ring-[#D9232E]/70 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#D9232E] focus:ring-1 focus:ring-[#D9232E]/70 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#A0121E] to-[#D9232E] hover:from-[#b81523] hover:to-[#e52e3a] text-white font-semibold text-sm shadow-[0_8px_24px_rgba(217,35,46,0.4)] active:scale-[0.98] disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#ef4444] hover:text-[#ff6b72] hover:underline transition-colors"
          >
            Create account
          </Link>
        </p>

        <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <span>Made with ❤️ by</span>
          <span className="font-semibold text-[#ef4444]">Shamshad Khan</span>
        </div>
      </div>
    </main>
  );
}
