"use client";

import React, { useState } from "react";
import { X, Trash2 } from "lucide-react";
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

const cats = ["makanan", "belanja", "transport", "tagihan", "gaji", "investasi"];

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

  return (
    <div className="w-full max-w-xs rounded-2xl bg-[#131823] border border-gray-800 p-4 space-y-3 text-white">
      <div className="flex items-center justify-between border-b border-gray-800 pb-2">
        <h2 className="text-xs font-bold">Edit Transaksi</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => setConfirmDelete(true)} className="text-red-400">
            <Trash2 className="w-4 h-4" />
          </button>
          <button type="button" onClick={onClose} className="text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {confirmDelete ? (
        <div className="py-2 space-y-2 text-center">
          <p className="text-xs font-bold">Hapus transaksi ini?</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setConfirmDelete(false)} className="py-1 rounded bg-gray-800 text-xs">Batal</button>
            <button type="button" onClick={() => { onDelete(transaction); onClose(); }} className="py-1 rounded bg-red-600 text-xs font-bold">Hapus</button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2">
          <div className="grid grid-cols-2 gap-1 bg-[#0B0E14] p-1 rounded-xl">
            <button type="button" onClick={() => setType("expense")} className={`py-1 text-[11px] rounded ${type === "expense" ? "bg-red-600 text-white" : "text-gray-400"}`}>Pengeluaran</button>
            <button type="button" onClick={() => setType("income")} className={`py-1 text-[11px] rounded ${type === "income" ? "bg-emerald-600 text-white" : "text-gray-400"}`}>Pemasukan</button>
          </div>
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-[#0B0E14] border border-gray-800" placeholder="Nominal" required />
          <select value={dompetName} onChange={(e) => setDompetName(e.target.value)} className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-[#0B0E14] border border-gray-800">
            {dompets.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
          <div className="grid grid-cols-3 gap-1">
            {cats.map((c) => (
              <button key={c} type="button" onClick={() => setCategory(c)} className={`py-1 text-[10px] capitalize rounded border ${category === c ? "bg-[#6C5CE7] border-[#6C5CE7]" : "bg-[#0B0E14] border-gray-800 text-gray-400"}`}>{c}</button>
            ))}
          </div>
          <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-[#0B0E14] border border-gray-800" placeholder="Catatan" />
          <input type="text" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-[#0B0E14] border border-gray-800" placeholder="Tanggal / Waktu" />

          <button type="submit" className="w-full py-2 rounded-xl bg-[#6C5CE7] text-xs font-bold">Simpan Perubahan</button>
        </form>
      )}
    </div>
  );
}

export function ModalEditTransaksi({ isOpen, transaction, dompets, onClose, onSave, onDelete }: Props) {
  if (!isOpen || !transaction) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <ModalEditForm
        key={transaction.id}
        transaction={transaction}
        dompets={dompets}
        onClose={onClose}
        onSave={onSave}
        onDelete={onDelete}
      />
    </div>
  );
}

