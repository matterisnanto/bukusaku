"use client";

import React, { useState, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft, Trash2, Calendar, Check, X, Camera,
  Plus, MoreHorizontal, Wallet, CreditCard, Banknote,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import { DompetItem } from "@/components/dashboard/DompetSlider";
import { TransactionItem } from "@/components/dashboard/RecentTransactions";

/* ========== Types & Constants ========== */
interface CustomCategory { id: string; label: string; icon: string; color: string; type: "income" | "expense"; }

const defaultCategories: CustomCategory[] = [
  { id: "gaji", label: "Gaji & Bonus", icon: "💰", color: "#6C5CE7", type: "income" },
  { id: "belanja", label: "Belanja & Hiburan", icon: "🛍️", color: "#EF4444", type: "expense" },
  { id: "makanan", label: "Makan & Minum", icon: "🍜", color: "#10B981", type: "expense" },
];

const monthNames = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const dayLabels = ["Min","Sen","Sel","Rab","Kam","Jum","Sab"];

function parseDateStr(dateStr: string): Date {
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date() : d;
}

function formatDateFull(d: Date): string {
  return d.getDate() + " " + monthNames[d.getMonth()] + " " + d.getFullYear();
}
function DatePickerModal({ date, onPick, onClose }: { date: string; onPick: (d: string) => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-xs bg-[#131823] border border-gray-800 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-white">Pilih Tanggal</h3>
        <button onClick={() => { onPick("Hari ini"); onClose(); }} className="w-full py-2 bg-gray-800 rounded-lg text-xs">Hari Ini</button>
        <button onClick={onClose} className="w-full py-2 bg-[#6C5CE7] rounded-lg text-xs">Tutup</button>
      </div>
    </div>
  );
}

function DeleteConfirmModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-xs bg-[#131823] border border-gray-800 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-white text-center">Hapus Transaksi?</h3>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 py-2 bg-gray-800 rounded-lg text-xs">Batal</button>
          <button onClick={onConfirm} className="flex-1 py-2 bg-[#EF4444] rounded-lg text-xs">Hapus</button>
        </div>
      </div>
    </div>
  );
}



export default function EditTransaksiPage() {
  const router = useRouter();
  const params = useParams();
  const [type, setType] = useState<"income" | "expense">("expense");
  const [date, setDate] = useState("Hari ini");
  const [amount, setAmount] = useState("0");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <div className="w-full min-h-screen max-w-md mx-auto bg-[#0B0E14] text-white flex flex-col relative px-4 pt-4 pb-28">
      <div className="sticky top-0 z-10 bg-[#0B0E14] flex items-center justify-between py-3 mb-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-xl bg-[#131823] border border-gray-800"><ArrowLeft className="w-4 h-4" /></button>
          <h1 className="text-base font-bold">Edit Transaksi</h1>
        </div>
        <button onClick={() => setShowDeleteConfirm(true)} className="p-2 rounded-xl bg-[#131823] border border-gray-800"><Trash2 className="w-4 h-4 text-[#EF4444]" /></button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); router.back(); }} className="flex-1 space-y-6 pb-12">
        <div className="grid grid-cols-2 gap-2 bg-[#131823] p-1 rounded-2xl border border-gray-800">
          <button type="button" onClick={() => setType("expense")} className={`py-2.5 text-xs font-bold rounded-xl transition-all ${type === "expense" ? "bg-[#EF4444] text-white" : "text-gray-400"}`}>Pengeluaran</button>
          <button type="button" onClick={() => setType("income")} className={`py-2.5 text-xs font-bold rounded-xl transition-all ${type === "income" ? "bg-[#10B981] text-white" : "text-gray-400"}`}>Pemasukan</button>
        </div>

        <button type="button" onClick={() => setShowDatePicker(true)} className="w-full p-4 rounded-2xl bg-[#131823] border border-[#1F2937] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-[#6C5CE7]" />
            <div className="text-left"><p className="text-[10px] text-gray-400">Tanggal</p><p className="text-sm font-semibold">{date}</p></div>
          </div>
          <span className="text-[11px] text-[#6C5CE7]">Ubah</span>
        </button>

        <div className="p-4 rounded-2xl bg-[#131823] border border-[#1F2937]">
          <label className="text-[10px] font-bold text-gray-400 uppercase">Nominal</label>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xl font-bold text-gray-500">Rp</span>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="bg-transparent text-2xl font-bold w-full focus:outline-none" />
          </div>
        </div>

        <div className="fixed bottom-16 left-0 right-0 max-w-md mx-auto px-4 pb-3 pt-2 bg-[#0B0E14]/90 backdrop-blur-md z-20">
          <button type="submit" className="w-full py-4 rounded-2xl bg-[#6C5CE7] text-sm font-bold shadow-xl flex items-center justify-center gap-2">
            <Check className="w-4 h-4 stroke-[3]" /> Perbarui Transaksi
          </button>
        </div>
      </form>

      {showDatePicker && <DatePickerModal date={date} onPick={setDate} onClose={() => setShowDatePicker(false)} />}
      {showDeleteConfirm && <DeleteConfirmModal onConfirm={() => router.back()} onCancel={() => setShowDeleteConfirm(false)} />}
    </div>
  );
}
