"use client";

import React, { useState } from "react";
import { Wallet, Landmark, CreditCard, PiggyBank, Store, DollarSign } from "lucide-react";
import { ModalShell } from "./ModalShell";

interface ModalTambahDompetProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (dompet: { name: string; balance: number; icon: string; color: string }) => Promise<void> | void;
}

const iconOptions = [
  { id: "wallet", icon: Wallet, label: "Dompet" },
  { id: "bank", icon: Landmark, label: "Bank" },
  { id: "card", icon: CreditCard, label: "Kartu" },
  { id: "piggy", icon: PiggyBank, label: "Tabungan" },
  { id: "store", icon: Store, label: "Kas Toko" },
  { id: "cash", icon: DollarSign, label: "Tunai" },
];

const colorOptions = [
  "#6C5CE7",
  "#10B981",
  "#3B82F6",
  "#F59E0B",
  "#EF4444",
  "#EC4899",
];

export function ModalTambahDompet({ isOpen, onClose, onSave }: ModalTambahDompetProps) {
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("wallet");
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await onSave({
        name,
        balance: Number(balance.replace(/\D/g, "")) || 0,
        icon: selectedIcon,
        color: selectedColor,
      });
      setName("");
      setBalance("");
    } catch {
      // error handled by parent
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose}>
      <div className="p-6 space-y-4">
        <h2 className="text-sm font-bold text-white pr-8">Tambah Dompet Baru</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-gray-400">Nama Dompet / Rekening</label>
            <input
              type="text"
              placeholder="Contoh: BCA Utama, Kas Warung, Gopay"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-gray-400">Saldo Awal (Rp)</label>
            <input
              type="number"
              placeholder="0"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]"
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-gray-400">Pilih Ikon</label>
            <div className="grid grid-cols-6 gap-2 mt-1.5">
              {iconOptions.map((item) => {
                const Icon = item.icon;
                const isSelected = selectedIcon === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setSelectedIcon(item.id)}
                    className={`p-2 rounded-lg flex items-center justify-center border transition-all ${
                      isSelected
                        ? "bg-[#6C5CE7]/20 border-[#6C5CE7] text-white"
                        : "bg-[#0B0E14] border-gray-800 text-gray-400"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-medium text-gray-400">Pilih Warna Aksen</label>
            <div className="flex gap-2.5 mt-1.5">
              {colorOptions.map((color) => (
                <button
                  type="button"
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  style={{ backgroundColor: color }}
                  className={`w-6 h-6 rounded-full transition-transform ${
                    selectedColor === color ? "ring-2 ring-white scale-110" : "opacity-80"
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !name.trim()}
            className="w-full py-2.5 mt-2 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] text-xs font-semibold text-white shadow-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Menyimpan..." : "Simpan Dompet"}
          </button>
        </form>
      </div>
    </ModalShell>
  );
}
