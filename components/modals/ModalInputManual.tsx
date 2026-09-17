"use client";
import React, { useState } from "react";
import { X } from "lucide-react";
import { DompetItem } from "@/components/dashboard/DompetSlider";
import { useSupabaseData } from "@/hooks/useSupabaseData";

interface ModalInputManualProps { isOpen: boolean; dompets: DompetItem[]; onClose: () => void; }
const CATEGORIES = [
  { id: "gaji", label: "Gaji", icon: "💰", color: "#6C5CE7", type: "income" },
  { id: "belanja", label: "Belanja", icon: "🛍️", color: "#EF4444", type: "expense" },
  { id: "makanan", label: "Makan", icon: "🍜", color: "#10B981", type: "expense" },
];

export function ModalInputManual({ isOpen, dompets, onClose }: ModalInputManualProps) {
  const { addTransaction, refresh } = useSupabaseData();
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES[1].id);
  const [walletId, setWalletId] = useState(dompets[0]?.id || "");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount.replace(/\D/g, "")) || 0;
    if (numAmount <= 0) return;
    setIsSubmitting(true);
    try {
      await addTransaction({ wallet_id: walletId, category, note: note || "", amount: numAmount, type: type === "income" ? "pemasukan" : "pengeluaran", date: new Date(date).toISOString() });
      await refresh();
      onClose();
    } catch (err: any) { alert("Gagal: " + err.message); } finally { setIsSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-[#131823] border border-gray-800/80 rounded-3xl w-full max-w-md p-5 sm:p-6 shadow-2xl h-auto max-h-[88vh] overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between mb-6"><h2 className="text-sm font-bold text-white">Tambah Transaksi</h2>
          <button onClick={onClose} className="p-1 text-gray-500 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-2 bg-[#0B0E14] p-1 rounded-xl">
            <button type="button" onClick={() => setType("expense")} className={`py-2 text-xs font-bold rounded-lg transition-all ${type === "expense" ? "bg-[#EF4444] text-white" : "text-gray-400"}`}>Pengeluaran</button>
            <button type="button" onClick={() => setType("income")} className={`py-2 text-xs font-bold rounded-lg transition-all ${type === "income" ? "bg-[#10B981] text-white" : "text-gray-400"}`}>Pemasukan</button>
          </div>
          <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Nominal (Rp)</label>
            <input type="text" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} placeholder="0" className="w-full bg-[#0B0E14] border border-gray-800 rounded-2xl px-4 py-3 text-2xl font-bold text-white placeholder:text-gray-600 focus:outline-none focus:border-[#6C5CE7]" />
          </div>
          <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 block">Pilih Dompet</label>
            <div className="grid grid-cols-2 gap-2">{dompets.map((d) => (
              <button key={d.id} type="button" onClick={() => setWalletId(d.id)} className={`p-3 rounded-xl border text-left transition-all ${walletId === d.id ? "border-[#6C5CE7] bg-[#6C5CE7]/10" : "border-gray-800 bg-[#0B0E14]"}`}>
                <p className="text-[10px] font-bold text-white truncate">{d.name}</p><p className="text-[9px] text-gray-500 truncate">Rp {d.balance.toLocaleString("id-ID")}</p>
              </button>))}
            </div>
          </div>
          <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 block">Kategori</label>
            <div className="grid grid-cols-4 gap-2">{CATEGORIES.filter(c => c.type === type).map((cat) => (
              <button key={cat.id} type="button" onClick={() => setCategory(cat.id)} className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border ${category === cat.id ? "border-[#6C5CE7] bg-[#6C5CE7]/10" : "border-gray-800 bg-[#0B0E14]"}`}>
                <span className="text-xl">{cat.icon}</span><span className="text-[9px] text-gray-400 truncate w-full text-center">{cat.label}</span>
              </button>))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Tanggal</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-[#0B0E14] border border-gray-800 rounded-xl px-3 py-2 text-xs text-white" /></div>
            <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Catatan</label><input type="text" placeholder="..." value={note} onChange={(e) => setNote(e.target.value)} className="w-full bg-[#0B0E14] border border-gray-800 rounded-xl px-3 py-2 text-xs text-white" /></div>
          </div>
          <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-[#6C5CE7] hover:bg-[#5A4AD1] text-white font-semibold text-sm rounded-2xl transition-all">{isSubmitting ? "..." : "Simpan Transaksi"}</button>
        </form>
      </div>
    </div>
  );
}