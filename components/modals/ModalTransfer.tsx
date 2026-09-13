"use client";

import React, { useState } from "react";
import { X, ArrowRightLeft } from "lucide-react";
import { DompetItem } from "@/components/dashboard/DompetSlider";

interface ModalTransferProps {
  isOpen: boolean;
  dompets: DompetItem[];
  onClose: () => void;
  onTransfer: (data: {
    fromWalletId: string;
    toWalletId: string;
    amount: number;
    adminFee: number;
    note: string;
  }) => void;
}

export function ModalTransfer({
  isOpen,
  dompets,
  onClose,
  onTransfer,
}: ModalTransferProps) {
  const [fromId, setFromId] = useState(dompets[0]?.id || "");
  const [toId, setToId] = useState(dompets[1]?.id || dompets[0]?.id || "");
  const [amount, setAmount] = useState("");
  const [adminFee, setAdminFee] = useState(0);
  const [note, setNote] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount.replace(/\D/g, "")) || 0;
    if (numAmount <= 0 || fromId === toId) return;

    onTransfer({
      fromWalletId: fromId,
      toWalletId: toId,
      amount: numAmount,
      adminFee,
      note,
    });
    setAmount("");
    setAdminFee(0);
    setNote("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#131823] border border-gray-800 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-[#6C5CE7]" />
            <h2 className="text-sm font-bold text-white">Transfer Antar Dompet</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-medium text-gray-400">Dari Dompet</label>
              <select
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="w-full mt-1 px-2.5 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
              >
                {dompets.map((d) => (
                  <option key={d.id} value={d.id} disabled={d.id === toId}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-medium text-gray-400">Ke Dompet</label>
              <select
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="w-full mt-1 px-2.5 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
              >
                {dompets.map((d) => (
                  <option key={d.id} value={d.id} disabled={d.id === fromId}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-medium text-gray-400">Nominal Transfer (Rp)</label>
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
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-medium text-gray-400">Biaya Admin (Rp)</label>
              <div className="flex gap-1.5">
                {[0, 2500, 6500].map((fee) => (
                  <button
                    key={fee}
                    type="button"
                    onClick={() => setAdminFee(fee)}
                    className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                      adminFee === fee
                        ? "bg-[#6C5CE7]/20 border-[#6C5CE7] text-[#6C5CE7]"
                        : "bg-[#0B0E14] border-gray-800 text-gray-400"
                    }`}
                  >
                    {fee === 0 ? "Gratis" : fee.toLocaleString("id-ID")}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="number"
              value={adminFee}
              onChange={(e) => setAdminFee(Number(e.target.value) || 0)}
              className="w-full mt-1.5 px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-gray-400">Catatan (Opsional)</label>
            <input
              type="text"
              placeholder="Contoh: Top-up Gopay, Tarik Tunai"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] text-xs font-semibold text-white shadow-lg transition-colors"
          >
            Kirim Transfer
          </button>
        </form>
      </div>
    </div>
  );
}
