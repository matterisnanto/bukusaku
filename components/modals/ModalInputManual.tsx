"use client";

import React, { useState, useEffect } from "react";
import { Check, MoreHorizontal } from "lucide-react";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { ModalShell } from "./ModalShell";
import { DompetItem } from "@/components/dashboard/DompetSlider";

const defaultCategories = [
  { id: "gaji", label: "Gaji & Bonus", icon: "💰", color: "#6C5CE7", type: "income" },
  { id: "belanja", label: "Belanja", icon: "🛍️", color: "#EF4444", type: "expense" },
  { id: "transfer", label: "Transfer", icon: "💸", color: "#F59E0B", type: "expense" },
  { id: "makanan", label: "Makan", icon: "🍜", color: "#10B981", type: "expense" },
  { id: "transport", label: "Transport", icon: "🚗", color: "#3B82F6", type: "expense" },
  { id: "tagihan", label: "Tagihan", icon: "📋", color: "#EF4444", type: "expense" },
  { id: "penyesuaian", label: "Penyesuaian", icon: "⚙️", color: "#6B7280", type: "expense" },
  { id: "investasi", label: "Investasi", icon: "📈", color: "#10B981", type: "income" },
];

export function ModalInputManual({ isOpen, dompets, onClose }: any) {
  const { addTransaction, refresh } = useSupabaseData();
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [walletId, setWalletId] = useState("");
  const [category, setCategory] = useState("makanan");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (dompets?.length > 0 && !walletId) setWalletId(dompets[0].id); }, [dompets, walletId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(amount.replace(/\D/g, "")) || 0;
    if (num <= 0) return alert("Nominal!");
    setLoading(true);
    try {
      await addTransaction({ wallet_id: walletId, category, note, amount: num, type: type === "income" ? "pemasukan" : "pengeluaran", date: new Date(date).toISOString() });
      await refresh(); onClose(); setAmount(""); setNote("");
    } catch (err: any) { alert(err.message); } finally { setLoading(false); }
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose}>
      <div className="p-6 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-[#131823] border border-gray-800">
            <button type="button" onClick={() => { setType("expense"); setCategory("makanan"); }} className={"py-2.5 rounded-xl text-[11px] font-bold transition-all " + (type === "expense" ? "bg-[#EF4444] text-white" : "text-gray-400 hover:text-gray-200")}>PENGELUARAN</button>
            <button type="button" onClick={() => { setType("income"); setCategory("gaji"); }} className={"py-2.5 rounded-xl text-[11px] font-bold transition-all " + (type === "income" ? "bg-[#10B981] text-white" : "text-gray-400 hover:text-gray-200")}>PEMASUKAN</button>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 tracking-wide">NOMINAL</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-gray-500 group-focus-within:text-[#6C5CE7]">Rp</div>
              <input type="text" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className="w-full pl-12 pr-4 py-3 text-2xl font-black rounded-2xl bg-[#131823] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]" placeholder="0" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 tracking-wide uppercase">Pilih Dompet</label>
            <div className="grid grid-cols-2 gap-2">
              {dompets?.map((d: any) => (
                <button key={d.id} type="button" onClick={() => setWalletId(d.id)} className={"relative p-3 rounded-xl border text-left transition-all " + (walletId === d.id ? "bg-[#131823] border-[#6C5CE7] text-white shadow-sm shadow-[#6C5CE7]/10" : "bg-[#131823] border-gray-800 text-gray-400 hover:text-gray-200")}>
                  <p className="text-[10px] font-bold truncate">{d.name}</p>
                  <p className="text-[9px] opacity-60">Rp {d.balance.toLocaleString("id-ID")}</p>
                  {walletId === d.id && <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#6C5CE7] flex items-center justify-center"><Check className="w-2.5 h-2.5 text-white" /></div>}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 tracking-wide uppercase">Pilih Kategori</label>
            <div className="grid grid-cols-4 gap-2">
              {defaultCategories.filter(c => c.type === type).map((cat) => (
                <button key={cat.id} type="button" onClick={() => setCategory(cat.id)} className={"flex flex-col items-center gap-1.5 p-3 rounded-xl border text-[11px] font-semibold transition-all " + (category === cat.id ? "bg-[#131823] border-[#6C5CE7] text-white shadow-sm shadow-[#6C5CE7]/10" : "bg-[#131823] border-gray-800 text-gray-400 hover:text-gray-200")}>
                  <span className="text-lg">{cat.icon}</span>
                  <span className="truncate">{cat.label.split(" &")[0]}</span>
                  {category === cat.id && <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#6C5CE7] flex items-center justify-center"><Check className="w-2.5 h-2.5 text-white" /></div>}
                </button>
              ))}
              <button type="button" className="flex items-center justify-center gap-1 p-3 rounded-xl border border-dashed border-gray-700 text-[11px] font-semibold text-gray-400 hover:text-gray-200 hover:border-gray-600 transition-all">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 tracking-wide">CATATAN (OPSIONAL)</label>
            <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className="w-full px-3 py-2.5 text-xs rounded-xl bg-[#131823] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]" placeholder="Tambahkan keterangan..." />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] text-xs font-bold text-white transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-[#6C5CE7]/20">{loading ? "Menyimpan..." : "Simpan Transaksi"}</button>
        </form>
      </div>
    </ModalShell>
  );
}
