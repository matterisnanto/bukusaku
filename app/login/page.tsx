"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, LogIn, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <div className="w-full min-h-screen max-w-md mx-auto bg-[#0B0E14] text-white flex flex-col items-center justify-center px-6 py-10">
      {/* Logo */}
      <div className="mb-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#6C5CE7] flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#6C5CE7]/30">
          <span className="text-2xl font-black text-white">B</span>
        </div>
        <h1 className="text-xl font-bold text-white">BukuSaku</h1>
        <p className="text-xs text-gray-400 mt-1">Masuk ke akunmu</p>
      </div>

      {/* Error */}
      {error && (
        <div className="w-full mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-center">
          <p className="text-xs text-red-400">{error}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleLogin} className="w-full space-y-4">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Email</label>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-[#131823] border border-gray-800 focus-within:border-[#6C5CE7] transition-colors">
            <Mail className="w-4 h-4 text-gray-500" />
            <input
              type="email"
              placeholder="email@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none font-medium"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Password</label>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-[#131823] border border-gray-800 focus-within:border-[#6C5CE7] transition-colors">
            <Lock className="w-4 h-4 text-gray-500" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none font-medium"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-500 hover:text-gray-300 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5B4BC4] disabled:bg-gray-800 disabled:text-gray-500 text-sm font-bold text-white transition-all active:scale-[0.98] flex items-center justify-center gap-2"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <LogIn className="w-4 h-4" />
              Masuk
            </>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="w-full flex items-center gap-3 my-6">
        <div className="flex-1 h-px bg-gray-800" />
        <span className="text-[10px] text-gray-500">atau</span>
        <div className="flex-1 h-px bg-gray-800" />
      </div>

      {/* Register link */}
      <Link
        href="/register"
        className="w-full py-3 rounded-xl bg-[#131823] border border-gray-800 text-center text-sm font-semibold text-gray-300 hover:border-gray-700 transition-all active:scale-[0.98]"
      >
        Daftar Akun Baru
      </Link>

      <p className="text-[10px] text-gray-600 mt-6 text-center">
        BukuSaku v2.4.0 — AI-Powered Financial Bookkeeping
      </p>
    </div>
  );
}
