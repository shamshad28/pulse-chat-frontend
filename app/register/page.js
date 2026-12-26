"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser } from "../../services/authService";
import useAuthStore from "../../store/authStore";
import SpiderEmblem from "../../components/ui/SpiderEmblem";
import { User, AtSign, Mail, Lock, Loader2, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [usernameSuggestions, setUsernameSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    if (e.target.name === "username" && usernameSuggestions.length > 0) {
      setUsernameSuggestions([]);
    }
  };

  const handlePickSuggestion = (suggestedUsername) => {
    setForm((prev) => ({ ...prev, username: suggestedUsername }));
    setError("");
    setUsernameSuggestions([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setUsernameSuggestions([]);

    if (!form.name.trim() || !form.username.trim() || !form.email.trim() || !form.password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const data = await registerUser({
        name: form.name.trim(),
        username: form.username.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      setUser(data.user);
      router.push("/chat");
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      const serverSuggestions = err.response?.data?.suggestions;
      if (Array.isArray(serverSuggestions) && serverSuggestions.length > 0) {
        setUsernameSuggestions(serverSuggestions);
      }
      if (serverMsg) {
        setError(serverMsg);
      } else if (err.code === "ECONNABORTED" || !err.response) {
        setError("Cannot connect to server. Please make sure the backend server is running.");
      } else {
        setError(err.message || "Registration failed. Please try again.");
      }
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
      <div className="relative z-10 flex items-center gap-3 mb-5 text-white select-none">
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
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#081422]/80 border border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.65)] p-7 sm:p-8 backdrop-blur-xl">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-white">Create Account</h1>
          <p className="text-xs text-slate-400 mt-1">
            Join PulseChat today with real-time last seen and calling
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#A0121E]/25 border border-[#D9232E]/50 text-red-200 text-xs font-medium text-center space-y-2">
            <p>{error}</p>
            {usernameSuggestions.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                {usernameSuggestions.map((suggested) => (
                  <button
                    key={suggested}
                    type="button"
                    onClick={() => handlePickSuggestion(suggested)}
                    className="px-2.5 py-1 rounded-full bg-[#081422]/80 border border-[#D9232E]/60 text-white hover:bg-gradient-to-r hover:from-[#A0121E] hover:to-[#D9232E] text-[11px] font-semibold transition-all cursor-pointer"
                  >
                    @{suggested}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                name="name"
                placeholder="Jane Doe"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#D9232E] focus:ring-1 focus:ring-[#D9232E]/70 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Username
            </label>
            <div className="relative">
              <AtSign className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                name="username"
                placeholder="janedoe or janedoe1"
                value={form.username}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#D9232E] focus:ring-1 focus:ring-[#D9232E]/70 transition-all"
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Same name is allowed — add a different number if taken (e.g. name1, name2).
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="email"
                name="email"
                placeholder="jane@example.com"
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
                placeholder="At least 6 characters"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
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
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#ef4444] hover:text-[#ff6b72] hover:underline transition-colors"
          >
            Sign in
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
