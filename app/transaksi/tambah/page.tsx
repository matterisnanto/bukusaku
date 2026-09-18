"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Wallet } from "lucide-react";
import { useSupabaseData } from "@/hooks/useSupabaseData";

const monthNames = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];

function formatDateFull(d: Date): string {
  const days = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
  return days[d.getDay()] + ", " + d.getDate() + " " + monthNames[d.getMonth()] + " " + d.getFullYear();
}

export default function TambahTransaksi() {
  const router = useRouter();
  const { dompets, addTransaction } = useSupabaseData();
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [walletId, setWalletId] = useState("");
  const [date, setDate] = useState(new Date());
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (dompets?.length > 0 && !walletId) setWalletId(dompets[0].id); }, [dompets, walletId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await addTransaction({ type, amount: parseInt(amount.replace(/\D/g, "")), wallet_id: walletId, category: "makanan", date: date.toISOString(), note: "" });
    setLoading(false);
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-white p-4 max-w-md mx-auto">
      <header className="flex items-center justify-between py-4 sticky top-0 bg-[#0B0E14] z-10">
        <button onClick={() => router.back()} className="p-2 rounded-xl bg-[#131823]"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="text-sm font-bold">Tambah Transaksi</h1>
        <div className="w-9" />
      </header>

      <form onSubmit={handleSubmit} className="space-y-6 pt-4">
        <div className="flex bg-[#131823] p-1 rounded-2xl">
            {(["expense", "income"] as const).map((t) => (
                <button key={t} type="button" onClick={() => setType(t)} className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all ${type === t ? (t === 'expense' ? 'bg-red-500/20 text-red-500' : 'bg-emerald-500/20 text-emerald-500') : 'text-gray-500'}`}>{t === 'income' ? 'Pemasukan' : 'Pengeluaran'}</button>
            ))}
        </div>

        <div className="text-center py-4">
            <input type="text" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, "."))} className="text-4xl font-bold w-full bg-transparent text-center focus:outline-none" placeholder="Rp 0" />
        </div>

        <div className="space-y-4">
            <button type="button" className="flex items-center gap-3 w-full p-4 rounded-xl bg-[#131823] border border-gray-800">
                <Calendar className="w-5 h-5 text-[#6C5CE7]" />
                <span className="text-xs">{formatDateFull(date)}</span>
            </button>
            
            <div className="grid grid-cols-2 gap-2">
                {dompets?.map((d: any) => (
                    <button key={d.id} type="button" onClick={() => setWalletId(d.id)} className={`p-4 rounded-xl border text-left ${walletId === d.id ? "border-[#6C5CE7]" : "border-gray-800"}`}>
                        <Wallet className="w-4 h-4 mb-2" />
                        <p className="text-xs font-bold">{d.name}</p>
                    </button>
                ))}
            </div>
        </div>

        <button type="submit" disabled={loading} className="w-full py-4 rounded-xl bg-[#6C5CE7] font-bold">{loading ? "Menyimpan..." : "Simpan"}</button>
      </form>
    </div>
  );
}