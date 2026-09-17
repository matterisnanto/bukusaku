"use client";

import React, { useState } from "react";
import { X, Utensils, ShoppingBag, Car, DollarSign, TrendingUp, Zap, Play, Heart, Coffee, HelpCircle } from "lucide-react";
import { DompetItem } from "@/lib/types/database";
import { useSupabaseData } from "@/hooks/useSupabaseData";

interface ModalInputManualProps {
  isOpen: boolean;
  dompets: DompetItem[];
  onClose: () => void;
  onSave?: (tx: any) => void;
}

const CATEGORIES = [
  { name: "Makanan", icon: Utensils, color: "#6C5CE7" },
  { name: "Belanja", icon: ShoppingBag, color: "#EC4899" },
  { name: "Transportasi", icon: Car, color: "#3B82F6" },
  { name: "Gaji", icon: DollarSign, color: "#10B981" },
  { name: "Investasi", icon: TrendingUp, color: "#06B6D4" },
  { name: "Tagihan", icon: Zap, color: "#F59E0B" },
  { name: "Hiburan", icon: Play, color: "#8B5CF6" },
  { name: "Kesehatan", icon: Heart, color: "#EF4444" },
  { name: "Kopi", icon: Coffee, color: "#D97706" },
  { name: "Lainnya", icon: HelpCircle, color: "#9CA3AF" },
];

export function ModalInputManual({ isOpen, dompets, onClose, onSave }: ModalInputManualProps) {
  const { addTransaction, refresh } = useSupabaseData();
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0].name);
  const [walletId, setWalletId] = useState(dompets[0]?.id || "");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount.replace(/\D/g, "")) || 0;
    if (numAmount <= 0) return;

    setIsSubmitting(true);
    try {
      await addTransaction({
        wallet_id: walletId,
        category,
        note: note || category,
        amount: numAmount,
        type: type === "income" ? "pemasukan" : "pengeluaran",
        date: new Date(date).toISOString(),
      });
      await refresh();
      if (onSave) onSave({ type, amount: numAmount, category, dompetId: walletId, note, date });
      onClose();
    } catch (err: any) {
      alert("Gagal: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-[#131823] border border-gray-800/80 rounded-3xl w-full max-w-md p-5 sm:p-6 shadow-2xl h-auto max-h-[88vh] overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white">Catat Transaksi</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 bg-[#0B0E14] p-1 rounded-xl">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${type === t ? "bg-[#6C5CE7] text-white" : "text-gray-400 hover:text-white"}`}
              >
                {t === "income" ? "Pemasukan" : "Pengeluaran"}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            placeholder="Rp 0"
            className="w-full bg-[#0B0E14] border border-gray-800 rounded-2xl px-4 py-3 text-2xl font-bold text-white placeholder:text-gray-600 focus:outline-none focus:border-[#6C5CE7]"
          />

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Dompet</label>
            <div className="grid grid-cols-2 gap-2">
              {dompets.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setWalletId(d.id)}
                  className={`p-3 rounded-xl border text-left ${walletId === d.id ? "border-[#6C5CE7] bg-[#6C5CE7]/10" : "border-gray-800 bg-[#0B0E14]"}`}
                >
                  <p className="text-[10px] font-bold text-white truncate">{d.name}</p>
                  <p className="text-[9px] text-gray-500 truncate">Rp {d.balance.toLocaleString("id-ID")}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Kategori</label>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setCategory(cat.name)}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${category === cat.name ? "ring-2 ring-white" : ""}`} style={{ backgroundColor: cat.color }}>
                    <cat.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[9px] font-medium text-gray-400 truncate w-full text-center">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-[#0B0E14] border border-gray-800 rounded-xl px-3 py-2 text-xs text-white" />
            <input type="text" placeholder="Catatan..." value={note} onChange={(e) => setNote(e.target.value)} className="bg-[#0B0E14] border border-gray-800 rounded-xl px-3 py-2 text-xs text-white" />
          </div>

          <button type="submit" disabled={isSubmitting || !amount} className="w-full py-3 bg-[#6C5CE7] hover:bg-[#5A4AD1] text-white font-semibold text-sm rounded-2xl transition-all mt-2">
            {isSubmitting ? "Menyimpan..." : "Simpan Transaksi"}
          </button>
        </form>
      </div>
    </div>
  );
}
