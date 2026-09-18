"use client";

import React, { useState, useEffect } from "react";
import { Check, MoreHorizontal, Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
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

const monthNames = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const dayLabels = ["S","S","R","K","J","S","M"];

function formatDateFull(d: Date): string {
  const days = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
  return days[d.getDay()] + ", " + d.getDate() + " " + monthNames[d.getMonth()] + " " + d.getFullYear();
}

function DatePickerModal({ date, onPick, onClose }: { date: Date; onPick: (d: Date) => void; onClose: () => void }) {
  const [vm, setVm] = useState(date.getMonth());
  const [vy, setVy] = useState(date.getFullYear());
  const [sel, setSel] = useState(date.getDate());
  const daysInMonth = new Date(vy, vm + 1, 0).getDate();
  const firstDow = new Date(vy, vm, 1).getDay();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-[#131823] border border-gray-800 p-5 rounded-2xl w-full max-w-xs space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => { if (vm === 0) { setVm(11); setVy(vy - 1); } else setVm(vm - 1); }} className="p-1.5 rounded-xl bg-[#0B0E14] border border-gray-800 text-gray-400 hover:text-white"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-xs font-bold text-white">{monthNames[vm]} {vy}</span>
        <div className="flex items-center justify-between pb-2 border-b border-gray-800">
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">Catat Transaksi Baru</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-xl bg-[#0B0E14] border border-gray-800 text-gray-400 hover:text-white hover:border-gray-600 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

          <button type="button" onClick={() => { if (vm === 11) { setVm(0); setVy(vy + 1); } else setVm(vm + 1); }} className="p-1.5 rounded-xl bg-[#0B0E14] border border-gray-800 text-gray-400 hover:text-white"><ChevronRight className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {dayLabels.map((d, i) => (<span key={i} className="text-[10px] font-bold text-gray-500 py-1">{d}</span>))}
          {cells.map((c, i) => c === null ? <div key={i} /> : (
            <button key={i} type="button" onClick={() => setSel(c)} className={`py-2 text-xs font-semibold rounded-xl transition-all ${sel === c ? "bg-[#6C5CE7] text-white shadow-md shadow-[#6C5CE7]/30" : "text-gray-300 hover:bg-gray-800"}`}>{c}</button>
          ))}
        </div>
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-800 text-xs font-bold text-gray-400 hover:bg-gray-800">Batal</button>
          <button type="button" onClick={() => { onPick(new Date(vy, vm, sel)); onClose(); }} className="flex-1 py-2 rounded-xl bg-[#6C5CE7] text-xs font-bold text-white shadow-lg shadow-[#6C5CE7]/20">Pilih</button>
        </div>
      </div>
    </div>
  );
}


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
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 tracking-wide uppercase">Tanggal Transaksi</label>
            <button type="button" onClick={() => setShowDatePicker(true)} className="w-full flex items-center justify-between p-3 rounded-xl bg-[#131823] border border-gray-800 text-xs font-semibold text-white hover:border-gray-600 transition-all">
              <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-[#6C5CE7]" /> {formatDateFull(date)}</span>
              <span className="text-[10px] text-gray-400 bg-gray-800 px-2 py-1 rounded-lg">Ubah</span>
            </button>
          </div>

                <button key={d.id} type="button" onClick={() => setWalletId(d.id)} className={"relative p-3 rounded-xl border text-left transition-all " + (walletId === d.id ? "bg-[#131823] border-[#6C5CE7] text-white shadow-sm shadow-[#6C5CE7]/10" : "bg-[#131823] border-gray-800 text-gray-400 hover:text-gray-200")}>
                  <p className="text-[10px] font-bold truncate">{d.name}</p>
                  <p className="text-[9px] opacity-60">Rp {d.balance.toLocaleString("id-ID")}</p>
                  {walletId === d.id && <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#6C5CE7] flex items-center justify-center"><Check className="w-2.5 h-2.5 text-white" /></div>}
                </button>
      {showDatePicker && <DatePickerModal date={date} onPick={setDate} onClose={() => setShowDatePicker(false)} />}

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
