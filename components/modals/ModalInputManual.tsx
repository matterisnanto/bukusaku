"use client";

import React, { useState } from "react";
import { PlusCircle } from "lucide-react";
import { DompetItem } from "@/components/dashboard/DompetSlider";
import { ModalShell } from "./ModalShell";

interface ModalInputManualProps {
  isOpen: boolean;
  dompets: DompetItem[];
  onClose: () => void;
  onSave: (tx: {
    type: "income" | "expense";
    amount: number;
    category: string;
    dompetId: string;
    note: string;
    date: string;
  }) => void;
}

const categories = ["Makanan", "Transportasi", "Belanja", "Tagihan", "Gaji", "Lainnya"];

export function ModalInputManual({
  isOpen,
  dompets,
  onClose,
  onSave,
}: ModalInputManualProps) {
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [dompetId, setDompetId] = useState(dompets[0]?.id || "");
  const [note, setNote] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount.replace(/\D/g, "")) || 0;
    if (numAmount <= 0) return;

    onSave({
      type,
      amount: numAmount,
      category,
      dompetId,
      note,
      date: new Date().toLocaleDateString("id-ID"),
    });

    setAmount("");
    setNote("");
    onClose();
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose}>
      <div className="p-6 space-y-4 text-white">
        <div className="flex items-center gap-2 pr-8">
          <PlusCircle className="w-4 h-4 text-[#6C5CE7]" />
          <h2 className="text-sm font-bold">Catat Transaksi Manual</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2 bg-[#0B0E14] p-1 rounded-xl border border-gray-800">
            <button
              type="button"
              onClick={() => setType("expense")}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === "expense" ? "bg-[#EF4444] text-white" : "text-gray-400"
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setType("income")}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === "income" ? "bg-[#10B981] text-white" : "text-gray-400"
              }`}
            >
              Pemasukan
            </button>
          </div>

          <div>
            <label className="text-[11px] font-medium text-gray-400">Nominal (Rp)</label>
            <input
              type="number"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-gray-400">Pilih Dompet</label>
            <select
              value={dompetId}
              onChange={(e) => setDompetId(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
            >
              {dompets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-medium text-gray-400">Kategori</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-medium text-gray-400">Catatan</label>
            <input
              type="text"
              placeholder="Keterangan transaksi"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] text-xs font-semibold text-white transition-colors"
          >
            Simpan Transaksi
          </button>
        </form>
      </div>
    </ModalShell>
  );
}
