"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  X,
  Trash2,
  ArrowLeft,
  Calendar,
  Check,
  Camera,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Wallet,
} from "lucide-react";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { VoiceInputButton } from "@/components/ui/VoiceInputButton";
import type { ParsedVoiceCommand } from "@/hooks/useVoiceInput";

interface CustomCategory {
  id: string;
  label: string;
  icon: string;
  color: string;
  type: "income" | "expense";
}

const defaultCategories: CustomCategory[] = [
  { id: "gaji", label: "Gaji & Bonus", icon: "💰", color: "#6C5CE7", type: "income" },
  { id: "belanja", label: "Belanja & Hiburan", icon: "🛍️", color: "#EF4444", type: "expense" },
  { id: "transfer", label: "Biaya Transfer", icon: "💸", color: "#F59E0B", type: "expense" },
  { id: "makanan", label: "Makan & Minum", icon: "🍜", color: "#10B981", type: "expense" },
  { id: "transport", label: "Transportasi", icon: "🚗", color: "#3B82F6", type: "expense" },
  { id: "tagihan", label: "Tagihan", icon: "📋", color: "#EF4444", type: "expense" },
  { id: "penyesuaian", label: "Penyesuaian Saldo", icon: "⚙️", color: "#6B7280", type: "expense" },
  { id: "investasi", label: "Investasi", icon: "📈", color: "#10B981", type: "income" },
];

const colorChips = ["#6C5CE7", "#3B82F6", "#06B6D4", "#10B981", "#34D399", "#F59E0B"];
const iconOptions = ["🛒","🍔","✈️","🏥","🎬","📚","🏋️","💊","🎵","🏠","💻","📱","🎁","🐱","🧹","📞","☕","🧘","👶","🔑"];
const monthNames = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const dayLabels = ["S","S","R","K","J","S","M"];

function parseDateStr(dateStr: string): Date {
  if (dateStr === "Hari ini") return new Date();
  if (dateStr === "Kemarin") { const d = new Date(); d.setDate(d.getDate() - 1); return d; }
  const parts = dateStr.split(", ");
  if (parts.length === 2) {
    const tokens = parts[1].split(" ");
    if (tokens.length === 3) {
      const day = parseInt(tokens[0]);
      const mIdx = monthNames.indexOf(tokens[1]);
      const year = parseInt(tokens[2]);
      if (!isNaN(day) && mIdx >= 0 && !isNaN(year)) return new Date(year, mIdx, day);
    }
  }
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date() : d;
}

function formatDateFull(d: Date): string {
  const days = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
  return days[d.getDay()] + ", " + d.getDate() + " " + monthNames[d.getMonth()] + " " + d.getFullYear();
}

function formatShortDate(d: Date): string {
  return d.getDate() + " " + monthNames[d.getMonth()] + " " + d.getFullYear();
}

/* Simpan tanggal sebagai ISO `YYYY-MM-DD` agar konsisten & mudah diurutkan. */
function toIsoDate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function DatePickerModal({ date, onPick, onClose }: { date: string; onPick: (d: Date) => void; onClose: () => void }) {
  const init = parseDateStr(date);
  const [vm, setVm] = useState(init.getMonth());
  const [vy, setVy] = useState(init.getFullYear());
  const [sel, setSel] = useState(init.getDate());
  const daysInMonth = new Date(vy, vm + 1, 0).getDate();
  const firstDow = new Date(vy, vm, 1).getDay();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  const prev = () => { if (vm === 0) { setVm(11); setVy(vy - 1); } else setVm(vm - 1); };
  const next = () => { if (vm === 11) { setVm(0); setVy(vy + 1); } else setVm(vm + 1); };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-[#131823] border border-gray-800 rounded-3xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <button onClick={prev} className="p-1.5 rounded-full hover:bg-gray-800"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm font-bold">{monthNames[vm]} {vy}</span>
          <button onClick={next} className="p-1.5 rounded-full hover:bg-gray-800"><ChevronRight className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-gray-500 font-bold mb-2">
          {dayLabels.map((d, i) => <div key={`dl-${i}`}>{d}</div>)}
          {cells.map((d, i) => d ? (
            <button key={i} onClick={() => setSel(d)} className={`py-1.5 rounded-lg ${sel === d ? "bg-[#6C5CE7] text-white" : "hover:bg-gray-800"}`}>{d}</button>
          ) : <div key={i} />)}
        </div>
        <button onClick={() => { onPick(new Date(vy, vm, sel)); onClose(); }} className="w-full py-3 bg-[#6C5CE7] rounded-xl text-xs font-bold text-white">Pilih Tanggal</button>
      </div>
    </div>
  );
}

function NewCategoryModal({ type, onSave, onClose }: { type: string; onSave: (cat: CustomCategory) => void; onClose: () => void }) {
  const [label, setLabel] = useState("");
  const [icon, setIcon] = useState(iconOptions[0]);
  const [color, setColor] = useState(colorChips[0]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-[#131823] border border-gray-800 rounded-3xl p-5 space-y-4">
        <h3 className="text-sm font-bold">Kategori Baru</h3>
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Nama Kategori" className="w-full p-3 rounded-xl bg-[#0B0E14] border border-gray-800 text-xs" />
        <div className="flex flex-wrap gap-2">
          {iconOptions.map((i) => <button key={i} onClick={() => setIcon(i)} className={`p-2 rounded-lg ${icon === i ? "bg-[#6C5CE7]" : "bg-[#0B0E14]"}`}>{i}</button>)}
        </div>
        <div className="flex gap-2">
          {colorChips.map((c) => <button key={c} onClick={() => setColor(c)} className="w-6 h-6 rounded-full" style={{ backgroundColor: c }} />)}
        </div>
        <button onClick={() => { onSave({ id: Date.now().toString(), label, icon, color, type: type as any }); onClose(); }} className="w-full py-3 bg-[#6C5CE7] rounded-xl text-xs font-bold">Simpan</button>
      </div>
    </div>
  );
}
function AllCategoriesSheet({ categories, active, onSelect, onClose }: { categories: CustomCategory[]; active: string; onSelect: (id: string) => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-sm bg-[#131823] border border-gray-800 rounded-3xl p-5 space-y-4 max-h-[85vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center"><h3 className="text-sm font-bold">Pilih Kategori</h3><button onClick={onClose}><X className="w-4 h-4" /></button></div>
        <div className="grid grid-cols-2 gap-2">{categories.map(c => (
          <button key={c.id} onClick={() => { onSelect(c.id); onClose(); }} className={`flex items-center gap-2 p-3 rounded-xl border ${active === c.id ? "border-[#6C5CE7]" : "border-gray-800"}`}>
            <span>{c.icon}</span> <span className="text-xs">{c.label}</span>
          </button>
        ))}</div>
      </div>
    </div>
  );
}

function DeleteConfirmModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
      <div className="w-full max-w-xs bg-[#131823] border border-gray-800 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-center">Hapus Transaksi?</h3>
        <p className="text-[10px] text-gray-400 text-center">Transaksi akan dihapus permanen.</p>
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
  const { id } = useParams();
  const { dompets, transactions, updateTransaction, deleteTransaction } = useSupabaseData();
  const [type, setType] = useState<"income" | "expense">("expense");
  const [date, setDate] = useState("Hari ini");
  const [amount, setAmount] = useState("0");
  const [category, setCategory] = useState("belanja");
  const [note, setNote] = useState("");
  const [selectedWalletId, setSelectedWalletId] = useState("");
  const [allCategories, setAllCategories] = useState(defaultCategories);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [saving, setSaving] = useState(false);
  const [rawDate, setRawDate] = useState<string>(new Date().toISOString());

  // Load transaction data from hook
  useEffect(() => {
    const tx = transactions.find((t) => t.id === id);
    if (tx) {
      setType(tx.type === "income" ? "income" : "expense");
      setAmount(String(tx.amount));
      setCategory(tx.category);
      setNote(tx.note === tx.category ? "" : tx.note);
      if ((tx as any).wallet_id) setSelectedWalletId((tx as any).wallet_id);
      if ((tx as any).raw_date) {
        setRawDate((tx as any).raw_date);
        const d = new Date((tx as any).raw_date);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        const diffDays = Math.floor((today.getTime() - target.getTime()) / 86400000);
        if (diffDays === 0) setDate("Hari ini");
        else if (diffDays === 1) setDate("Kemarin");
        else {
          const mo = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
          const days = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
          setDate(`${days[d.getDay()]}, ${d.getDate()} ${mo[d.getMonth()]} ${d.getFullYear()}`);
        }
      }
    }
  }, [id, transactions]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const dbType = type === "income" ? "pemasukan" : "pengeluaran";
      const dateForDb = rawDate || new Date().toISOString();
      await updateTransaction(id as string, {
        type: dbType,
        amount: Number(amount),
        category,
        note: note || category,
        wallet_id: selectedWalletId || undefined,
        date: dateForDb,
      });
      router.back();
    } catch (err) {
      alert("Gagal memperbarui: " + (err instanceof Error ? err.message : String(err)));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTransaction(id as string);
      router.back();
    } catch (err) {
      alert("Gagal menghapus: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  // Apply parsed voice command to form state
  const handleVoiceResult = (parsed: ParsedVoiceCommand) => {
    if (parsed.amount > 0) setAmount(String(parsed.amount));
    if (parsed.type === "income" || parsed.type === "expense") setType(parsed.type);
    if (parsed.note) setNote(parsed.note);
  };

  // Tanggal pilihan: label tampilan + nilai ISO yang benar-benar disimpan
  const handlePickDate = (d: Date) => {
    setDate(formatDateFull(d));
    setRawDate(toIsoDate(d));
  };

  return (
    <div className="w-full min-h-screen max-w-md mx-auto bg-[#0B0E14] text-white flex flex-col relative px-4 pt-4 pb-28">
      <div className="sticky top-0 z-10 bg-[#0B0E14] flex items-center justify-between py-3 mb-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-xl bg-[#131823] border border-gray-800"><ArrowLeft className="w-4 h-4" /></button>
          <h1 className="text-base font-bold">Edit Transaksi</h1>
        </div>
        <button onClick={() => setShowDeleteConfirm(true)} className="p-2 rounded-xl bg-[#131823] border border-gray-800"><Trash2 className="w-4 h-4 text-[#EF4444]" /></button>
      </div>

      <form onSubmit={handleUpdate} className="flex-1 space-y-6">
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
          <div className="flex items-center justify-between gap-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase">Nominal</label>
            <VoiceInputButton onResult={handleVoiceResult} />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xl font-bold text-gray-500">Rp</span>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="bg-transparent text-2xl font-bold w-full focus:outline-none" />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 tracking-wide">DOMPET / SUMBER DANA</label>
          <div className="grid grid-cols-3 gap-2">
            {dompets.map((d) => (
              <button
                type="button"
                key={d.id}
                onClick={() => setSelectedWalletId(d.id)}
                className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border text-[11px] font-semibold transition-all ${
                  selectedWalletId === d.id ? "bg-[#131823] border-[#6C5CE7] text-white" : "bg-[#131823] border-gray-800 text-gray-400"
                }`}
              >
                <Wallet className="w-4 h-4 text-[#6C5CE7]" />
                <span className="truncate w-full text-center">{d.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold text-gray-400 tracking-wide">KATEGORI</label>
          <div className="grid grid-cols-4 gap-2">
            {allCategories.filter(c => c.type === type).slice(0, 3).map(cat => (
              <button
                type="button"
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-[11px] font-semibold transition-all ${
                  category === cat.id ? "bg-[#131823] border-[#6C5CE7] text-white" : "bg-[#131823] border-gray-800 text-gray-400"
                }`}
              >
                <span className="text-lg">{cat.icon}</span>
                <span className="truncate">{cat.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowAllCategories(true)}
              className="flex flex-col items-center justify-center gap-1 p-3 rounded-xl border border-dashed border-gray-700 text-[11px] font-semibold text-gray-400"
            >
              <MoreHorizontal className="w-4 h-4" /> Lainnya
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 tracking-wide">CATATAN (OPSIONAL)</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3 py-2.5 text-xs rounded-xl bg-[#131823] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
            placeholder="Tambahkan keterangan..."
          />
        </div>

        <button type="button" className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-[#131823] border border-dashed border-gray-700 text-[11px] font-semibold text-gray-400">
          <Camera className="w-4 h-4" /> Tambah Foto Nota
        </button>

        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto px-4 pb-6 pt-2 bg-[#0B0E14] z-20">
          <button type="submit" disabled={saving} className="w-full py-4 rounded-2xl bg-[#6C5CE7] text-sm font-bold shadow-xl flex items-center justify-center gap-2 disabled:opacity-50">
            <Check className="w-4 h-4 stroke-[3]" /> {saving ? "Menyimpan..." : "Perbarui Transaksi"}
          </button>
        </div>
      </form>

      {showDatePicker && <DatePickerModal date={date} onPick={handlePickDate} onClose={() => setShowDatePicker(false)} />}
      {showAllCategories && <AllCategoriesSheet categories={allCategories.filter(c => c.type === type)} active={category} onSelect={setCategory} onClose={() => setShowAllCategories(false)} />}
      {showNewCategory && <NewCategoryModal type={type} onSave={(cat) => { setAllCategories((p) => [...p, cat]); setCategory(cat.id); }} onClose={() => setShowNewCategory(false)} />}
      {showDeleteConfirm && <DeleteConfirmModal onConfirm={handleDelete} onCancel={() => setShowDeleteConfirm(false)} />}
    </div>
  );
}
