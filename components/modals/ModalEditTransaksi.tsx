"use client";

import React, { useState } from "react";
import { X, Trash2, ArrowLeft, Calendar, Check, Plus, Camera } from "lucide-react";
import { DompetItem } from "@/components/dashboard/DompetSlider";
import { TransactionItem } from "@/components/dashboard/RecentTransactions";

interface Props {
  isOpen: boolean;
  transaction: TransactionItem | null;
  dompets: DompetItem[];
  onClose: () => void;
  onSave: (updated: TransactionItem, original: TransactionItem) => void;
  onDelete: (deleted: TransactionItem) => void;
}

const categories = [
  { id: "gaji", label: "Gaji & Bonus" },
  { id: "belanja", label: "Belanja & Hiburan" },
  { id: "transfer", label: "Biaya Transfer" },
  { id: "makanan", label: "Makan & Minum" },
  { id: "transport", label: "Transportasi" },
  { id: "tagihan", label: "Tagihan" },
  { id: "penyesuaian", label: "Penyesuaian Saldo" },
  { id: "investasi", label: "Investasi" },
];

function formatDateLabel(dateStr: string) {
  if (dateStr.includes("Hari ini") || dateStr.includes("Kemarin") || dateStr.includes("Sep")) return dateStr;
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

function ModalEditForm({ transaction, dompets, onClose, onSave, onDelete }: Omit<Props, "isOpen"> & { transaction: TransactionItem }) {
  const [type, setType] = useState<"income" | "expense">(transaction.type === "income" ? "income" : "expense");
  const [amount, setAmount] = useState(transaction.amount.toString());
  const [dompetName, setDompetName] = useState(transaction.dompetName || dompets[0]?.name || "");
  const [category, setCategory] = useState(transaction.category?.toLowerCase() || "makanan");
  const [note, setNote] = useState(transaction.note || "");
  const [date, setDate] = useState(transaction.date || "Hari ini");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount.replace(/\D/g, "")) || 0;
    if (num <= 0) return;
    onSave({ ...transaction, type, amount: num, dompetName, category, note, date }, transaction);
    onClose();
  };

  const activeColor = type === "income" ? "#10B981" : "#EF4444";

  return (
    <div className="w-full max-w-sm rounded-2xl bg-[#0B0E14] border border-gray-800 text-white overflow-hidden flex flex-col max-h-[90vh]">
      <div className="flex items-center justify-between px-4 py-3 bg-[#131823] border-b border-gray-800">
        <div className="flex items-center gap-2">
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-white">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-sm font-bold">Edit Transaksi</h2>
        </div>
        <button type="button" onClick={() => setConfirmDelete(true)} className="text-[#EF4444] hover:bg-red-500/10 p-1.5 rounded-lg transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="overflow-y-auto p-4 space-y-4">
        {confirmDelete ? (
          <div className="py-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-[#EF4444] flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Hapus Transaksi ini?</p>
              <p className="text-[11px] text-gray-400 mt-1">Transaksi akan dihapus dan saldo dompet akan dikembalikan.</p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button type="button" onClick={() => setConfirmDelete(false)} className="py-2.5 rounded-xl bg-[#131823] border border-gray-800 text-xs font-semibold text-gray-300">Batal</button>
              <button type="button" onClick={() => { onDelete(transaction); onClose(); }} className="py-2.5 rounded-xl bg-[#EF4444] hover:bg-red-700 text-xs font-bold text-white transition-colors">Hapus</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 bg-[#131823] p-1 rounded-xl border border-gray-800">
              <button type="button" onClick={() => setType("expense")} className={`py-2 text-xs font-bold rounded-lg transition-all ${type === "expense" ? "bg-[#EF4444] text-white shadow-lg shadow-red-500/20" : "text-gray-400 hover:text-gray-200"}`}>Pengeluaran</button>
              <button type="button" onClick={() => setType("income")} className={`py-2 text-xs font-bold rounded-lg transition-all ${type === "income" ? "bg-[#10B981] text-white shadow-lg shadow-emerald-500/20" : "text-gray-400 hover:text-gray-200"}`}>Pemasukan</button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[#131823] border border-gray-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#6C5CE7]/10 flex items-center justify-center text-[#6C5CE7]">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400">Tanggal Transaksi</p>
                  <p className="text-xs font-semibold text-white">{formatDateLabel(date)}</p>
                </div>
              </div>
              <button type="button" className="text-[11px] font-medium text-[#6C5CE7] hover:underline">Ubah</button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 tracking-wide">NOMINAL TRANSAKSI</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-semibold">Rp</span>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full pl-8 pr-3 py-3 text-lg font-bold rounded-xl bg-[#131823] border border-gray-800 focus:outline-none focus:border-[#6C5CE7] transition-colors" style={{ color: activeColor }} required />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 tracking-wide">PILIH DOMPET</label>
              <div className="grid grid-cols-1 gap-2">
                {dompets.map((d) => (
                  <button key={d.id} type="button" onClick={() => setDompetName(d.name)} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${dompetName === d.name ? "bg-[#131823] border-[#6C5CE7] shadow-sm shadow-[#6C5CE7]/10" : "bg-[#131823] border-gray-800 hover:border-gray-700"}`}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-bold" style={{ backgroundColor: d.color }}>{d.name.charAt(0)}</div>
                      <span className="text-xs font-semibold text-white">{d.name}</span>
                    </div>
                    {dompetName === d.name && <div className="w-5 h-5 rounded-full bg-[#6C5CE7] flex items-center justify-center"><Check className="w-3 h-3 text-white" /></div>}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 tracking-wide">KATEGORI</label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((cat) => (
                  <button key={cat.id} type="button" onClick={() => setCategory(cat.id)} className={`relative flex items-center justify-center p-3 rounded-xl border text-[11px] font-semibold transition-all ${category === cat.id ? "bg-[#131823] border-[#6C5CE7] text-white shadow-sm shadow-[#6C5CE7]/10" : "bg-[#131823] border-gray-800 text-gray-400 hover:text-gray-200"}`}>
                    {cat.label}
                    {category === cat.id && <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#6C5CE7] flex items-center justify-center"><Check className="w-2.5 h-2.5 text-white" /></div>}
                  </button>
                ))}
                <button type="button" className="flex items-center justify-center gap-1 p-3 rounded-xl border border-dashed border-gray-700 text-[11px] font-semibold text-gray-400 hover:text-gray-200 hover:border-gray-600 transition-all"><Plus className="w-3.5 h-3.5" /> Tambah</button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 tracking-wide">CATATAN (OPSIONAL)</label>
              <div className="relative">
                <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className="w-full px-3 pr-8 py-2.5 text-xs rounded-xl bg-[#131823] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]" placeholder="Tambahkan keterangan..." />
                {note && <button type="button" onClick={() => setNote("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"><X className="w-3.5 h-3.5" /></button>}
              </div>
            </div>

            <button type="button" className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-[#131823] border border-dashed border-gray-700 text-[11px] font-semibold text-gray-400 hover:text-gray-200 hover:border-gray-600 transition-all"><Camera className="w-4 h-4" /> Tambah Foto Nota</button>

            <button type="submit" className="w-full py-3 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] text-xs font-bold text-white transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-[#6C5CE7]/20"><Check className="w-4 h-4" /> Perbarui Transaksi</button>
          </form>
        )}
      </div>
    </div>
  );
}

export function ModalEditTransaksi({ isOpen, transaction, dompets, onClose, onSave, onDelete }: Props) {
  if (!isOpen || !transaction) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
      <ModalEditForm key={transaction.id} transaction={transaction} dompets={dompets} onClose={onClose} onSave={onSave} onDelete={onDelete} />
    </div>
  );
}