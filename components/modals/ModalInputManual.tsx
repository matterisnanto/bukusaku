"use client";

import React, { useState, useMemo } from "react";
import { 
  PlusCircle, X, Utensils, ShoppingBag, Car, DollarSign, 
  TrendingUp, Zap, Play, Heart, Coffee, HelpCircle,
  ArrowLeftRight, Scale, Calendar, Check, Wallet
} from "lucide-react";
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

type TransType = "income" | "expense" | "transfer" | "adjustment";

export function ModalInputManual({
  isOpen,
  dompets,
  onClose,
  onSave,
}: ModalInputManualProps) {
  const { addTransaction, transferBetweenWallets, updateDompetBalance, refresh } = useSupabaseData();
  const [type, setType] = useState<TransType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0].name);
  const [walletId, setWalletId] = useState(dompets[0]?.id || "");
  const [targetWalletId, setTargetWalletId] = useState(dompets[1]?.id || dompets[0]?.id || "");
  const [adminFee, setAdminFee] = useState("0");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeWallet = useMemo(() => dompets.find(d => d.id === walletId) || dompets[0], [dompets, walletId]);

  const displayAmount = useMemo(() => {
    const num = Number(amount.replace(/\D/g, "")) || 0;
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  }, [amount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount.replace(/\D/g, "")) || 0;
    if (numAmount <= 0 && type !== "adjustment") return;

    setIsSubmitting(true);
    try {
      if (type === "income" || type === "expense") {
        await addTransaction({
          wallet_id: walletId,
          category,
          note: note || category,
          amount: numAmount,
          type: type === "income" ? "pemasukan" : "pengeluaran",
          date: new Date(date).toISOString(),
        });
      } else if (type === "transfer") {
        await transferBetweenWallets(
          walletId,
          targetWalletId,
          numAmount,
          Number(adminFee) || 0,
          note || "Transfer Antar Dompet",
          new Date(date).toISOString()
        );
      } else if (type === "adjustment") {
        await updateDompetBalance(walletId, numAmount);
      }

      await refresh();
      if (onSave) onSave({ type, amount: numAmount, category, dompetId: walletId, note, date });
      
      alert("Transaksi Berhasil Disimpan!");
      handleClose();
    } catch (err: any) {
      alert("Gagal: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setAmount("");
    setNote("");
    setAdminFee("0");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-md bg-[#131823] border-t sm:border border-gray-800 rounded-t-[2.5rem] sm:rounded-[2rem] overflow-hidden">
        <div className="p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#6C5CE7]/10 flex items-center justify-center">
                <PlusCircle className="w-4 h-4 text-[#6C5CE7]" />
              </div>
              <h2 className="text-sm font-bold text-white">Catat Transaksi</h2>
            </div>
            <button onClick={handleClose} className="p-1.5 rounded-full bg-gray-800/50 text-gray-400 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex p-0.5 bg-[#0B0E14] rounded-xl border border-gray-800 overflow-x-auto no-scrollbar">
            {[
              { id: "expense", label: "Keluar", icon: PlusCircle },
              { id: "income", label: "Masuk", icon: PlusCircle },
              { id: "transfer", label: "Transfer", icon: ArrowLeftRight },
              { id: "adjustment", label: "Saldo", icon: Scale },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id as TransType)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all whitespace-nowrap ${
                  type === t.id ? "bg-[#6C5CE7] text-white shadow-lg shadow-[#6C5CE7]/20" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <t.icon className="w-3 h-3" />
                {t.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="text-center space-y-0.5 py-1">
              <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Nominal</p>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-lg font-bold text-gray-400">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setAmount(val ? Number(val).toLocaleString("id-ID") : "");
                  }}
                  placeholder="0"
                  className="bg-transparent text-2xl font-extrabold text-white focus:outline-none w-full text-center placeholder-gray-800"
                />
              </div>
            </div>

            <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-1 no-scrollbar">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Wallet className="w-3 h-3" /> {type === "transfer" ? "Dari Dompet" : "Gunakan Dompet"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {dompets.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setWalletId(d.id)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        walletId === d.id
                          ? "border-[#6C5CE7] bg-[#6C5CE7]/10 text-white"
                          : "border-gray-800 bg-[#0B0E14] text-gray-400 hover:border-gray-700"
                      }`}
                    >
                      <p className="text-[10px] font-bold text-white truncate">{d.name}</p>
                      <p className="text-[9px] text-gray-500 mt-0.5">Rp {d.balance.toLocaleString('id-ID')}</p>
                    </button>
                  ))}
                </div>
              </div>

              {type === "transfer" && (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                    <ArrowLeftRight className="w-3 h-3" /> Ke Dompet Tujuan
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {dompets.filter(d => d.id !== walletId).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setTargetWalletId(d.id)}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          targetWalletId === d.id
                            ? "border-[#10B981] bg-[#10B981]/10 text-white"
                            : "border-gray-800 bg-[#0B0E14] text-gray-400 hover:border-gray-700"
                        }`}
                      >
                        <p className="text-[10px] font-bold text-white truncate">{d.name}</p>
                        <p className="text-[9px] text-gray-500 mt-0.5">Rp {d.balance.toLocaleString("id-ID")}</p>
                      </button>
                    ))}
                  </div>
                  <div className="pt-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Biaya Admin (Opsional)</label>
                    <input
                      type="number"
                      value={adminFee}
                      onChange={(e) => setAdminFee(e.target.value)}
                      className="w-full mt-1.5 px-4 py-3 rounded-xl bg-[#0B0E14] border border-gray-800 text-xs text-white focus:outline-none"
                      placeholder="0"
                    />
                  </div>
                </div>
              )}

              {(type === "income" || type === "expense") && (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pilih Kategori</label>
                  <div className="grid grid-cols-5 gap-3 pt-1">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => setCategory(cat.name)}
                        className="flex flex-col items-center gap-1.5 transition-transform active:scale-90"
                      >
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: cat.color }}>
                          <cat.icon className="w-5 h-5" />
                        </div>
                        <span className="text-[9px] font-medium truncate w-full text-center text-gray-400">{cat.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" /> Tanggal
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#0B0E14] border border-gray-800 text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Catatan</label>
                  <input
                    type="text"
                    placeholder="..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#0B0E14] border border-gray-800 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || (!amount && type !== "adjustment")}
              className="w-full py-4 rounded-2xl bg-[#6C5CE7] hover:bg-[#5A4AD1] disabled:bg-gray-800 text-sm font-bold text-white shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              {isSubmitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check className="w-4 h-4 stroke-[3]" /> Simpan Transaksi</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}