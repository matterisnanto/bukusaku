"use client";

import React, { useState } from "react";
import { X, Scale, AlertCircle } from "lucide-react";
import { DompetItem } from "@/components/dashboard/DompetSlider";

interface ModalPenyesuaianSaldoProps {
  isOpen: boolean;
  dompets: DompetItem[];
  onClose: () => void;
  onSave: (data: {
    dompetId: string;
    actualBalance: number;
    difference: number;
    note: string;
  }) => void;
}

export function ModalPenyesuaianSaldo({
  isOpen,
  dompets,
  onClose,
  onSave,
}: ModalPenyesuaianSaldoProps) {
  const [selectedDompetId, setSelectedDompetId] = useState(
    dompets[0]?.id || ""
  );
  const [actualBalanceInput, setActualBalanceInput] = useState("");
  const [note, setNote] = useState("Penyesuaian Saldo Fisik");

  if (!isOpen) return null;

  const currentDompet = dompets.find((d) => d.id === selectedDompetId) || dompets[0];
  const systemBalance = currentDompet ? currentDompet.balance : 0;
  const actualBalance = Number(actualBalanceInput.replace(/\D/g, "")) || 0;
  const difference = actualBalance - systemBalance;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDompet) return;
    onSave({
      dompetId: currentDompet.id,
      actualBalance,
      difference,
      note,
    });
    setActualBalanceInput("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#131823] border border-gray-800 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#6C5CE7]" />
            <h2 className="text-sm font-bold text-white">Penyesuaian Saldo Fisik</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-gray-400">Pilih Dompet</label>
            <select
              value={selectedDompetId}
              onChange={(e) => setSelectedDompetId(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
            >
              {dompets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} (Saldo: {formatCurrency(d.balance)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-medium text-gray-400">
              Saldo Aktual (Fisik / Rekening Riil)
            </label>
            <input
              type="number"
              placeholder="0"
              value={actualBalanceInput}
              onChange={(e) => setActualBalanceInput(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
              required
            />
          </div>

          {actualBalanceInput !== "" && (
            <div
              className={`p-3 rounded-xl border text-xs space-y-1 ${
                difference >= 0
                  ? "bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]"
                  : "bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444]"
              }`}
            >
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Selisih: {difference >= 0 ? "+" : ""}{formatCurrency(difference)}</span>
              </div>
              <p className="text-[10px] text-gray-400">
                {difference >= 0
                  ? "Akan dicatat sebagai pemasukan penyesuaian."
                  : "Akan dicatat sebagai pengeluaran penyesuaian."}
              </p>
            </div>
          )}

          <div>
            <label className="text-[11px] font-medium text-gray-400">Catatan Penyesuaian</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] text-xs font-semibold text-white shadow-lg transition-colors"
          >
            Terapkan Penyesuaian
          </button>
        </form>
      </div>
    </div>
  );
}
