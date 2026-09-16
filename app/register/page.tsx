"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, Eye, EyeOff, UserPlus, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (password.length < 6) { setError("Password minimal 6 karakter"); setLoading(false); return; }
    const { error: authError } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
    if (authError) { setError(authError.message); setLoading(false); return; }
    setSuccess(true);
    setLoading(false);
  };

  if (success) {
    return (
      <div className="w-full min-h-screen max-w-md mx-auto bg-[#0B0E14] text-white flex flex-col items-center justify-center px-6">
        <div className="w-16 h-16 rounded-full bg-[#10B981]/20 flex items-center justify-center mx-auto mb-4"><UserPlus className="w-8 h-8 text-[#10B981]" /></div>
        <h2 className="text-lg font-bold text-white mb-2">Pendaftaran Berhasil!</h2>
        <p className="text-xs text-gray-400 text-center mb-6">Silakan cek email untuk verifikasi, lalu masuk.</p>
        <Link href="/login" className="w-full py-3 rounded-xl bg-[#6C5CE7] text-center text-sm font-bold text-white hover:bg-[#5B4BC4] transition-all active:scale-[0.98]">Kembali ke Masuk</Link>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen max-w-md mx-auto bg-[#0B0E14] text-white flex flex-col items-center justify-center px-6">
      <div className="mb-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#6C5CE7] flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#6C5CE7]/30"><span className="text-2xl font-black text-white">B</span></div>
        <h1 className="text-xl font-bold text-white">BukuSaku</h1>
        <p className="text-xs text-gray-400 mt-1">Buat akun baru</p>
      </div>
      {error && <div className="w-full mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-center"><p className="text-xs text-red-400">{error}</p></div>}
      <form onSubmit={handleRegister} className="w-full space-y-4">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Nama</label>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-[#131823] border border-gray-800 focus-within:border-[#6C5CE7] transition-colors">
            <User className="w-4 h-4 text-gray-500" />
            <input type="text" placeholder="Nama lengkapmu" value={name} onChange={(e) => setName(e.target.value)} required className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none font-medium" />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Email</label>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-[#131823] border border-gray-800 focus-within:border-[#6C5CE7] transition-colors">
            <Mail className="w-4 h-4 text-gray-500" />
            <input type="email" placeholder="email@domain.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none font-medium" />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Password</label>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-[#131823] border border-gray-800 focus-within:border-[#6C5CE7] transition-colors">
            <Lock className="w-4 h-4 text-gray-500" />
            <input type={showPw ? "text" : "password"} placeholder="Minimal 6 karakter" value={password} onChange={(e) => setPassword(e.target.value)} required className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none font-medium" />
            <button type="button" onClick={() => setShowPw(!showPw)} className="text-gray-500 hover:text-gray-300 transition-colors">{showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5B4BC4] disabled:bg-gray-800 disabled:text-gray-500 text-sm font-bold text-white transition-all active:scale-[0.98] flex items-center justify-center gap-2">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><UserPlus className="w-4 h-4" />Daftar</>}
        </button>
      </form>
      <p className="text-xs text-gray-400 mt-6 text-center">Sudah punya akun? <Link href="/login" className="text-[#6C5CE7] font-semibold hover:underline">Masuk di sini</Link></p>
    </div>
  );
}
