"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRightLeft, Plus, CreditCard, Banknote, Wallet, Pencil } from "lucide-react";
import { DompetItem } from "@/components/dashboard/DompetSlider";
import { ModalTambahDompet } from "@/components/modals/ModalTambahDompet";
import { ModalTransfer } from "@/components/modals/ModalTransfer";

// Mock data - in real app would come from context/API
const initialDompets: DompetItem[] = [
  { id: "1", name: "Dompet Utama", balance: 1000000, type: "cash", color: "#6C5CE7" },
  { id: "2", name: "BCA", balance: 2500000, type: "bank", color: "#3B82F6" },
  { id: "3", name: "GoPay", balance: 500000, type: "ewallet", color: "#10B981" },
];

export default function KelolaDompetPage() {
  const router = useRouter();
  const [dompets, setDompets] = useState<DompetItem[]>(initialDompets);
  const [isTambahOpen, setIsTambahOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getIcon = (type: DompetItem["type"]) => {
    switch (type) {
      case "bank":
        return CreditCard;
      case "cash":
        return Banknote;
      default:
        return Wallet;
    }
  };

  const handleSaveDompet = (data: { name: string; balance: number; icon: string; color: string }) => {
    const newDompet: DompetItem = {
      id: Date.now().toString(),
      name: data.name,
      balance: data.balance,
      type: data.icon === "bank" ? "bank" : data.icon === "cash" ? "cash" : "ewallet",
      color: data.color,
    };
    setDompets((prev) => [...prev, newDompet]);
  };

  const handleTransfer = (data: {
    fromWalletId: string;
    toWalletId: string;
    amount: number;
    adminFee: number;
    note: string;
  }) => {
    setDompets((prev) =>
      prev.map((d) => {
        if (d.id === data.fromWalletId) return { ...d, balance: d.balance - data.amount - data.adminFee };
        if (d.id === data.toWalletId) return { ...d, balance: d.balance + data.amount };
        return d;
      })
    );
  };

  return (
    <div className="flex-1 min-h-screen text-white pb-24">
      {/* Header Top Bar */}
      <div className="sticky top-0 z-40 px-4 py-4 bg-[#0B0E14]/95 backdrop-blur-md border-b border-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl bg-[#131823] border border-gray-800 hover:border-gray-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-gray-300" />
            </Link>
            <h1 className="text-base font-bold">Kelola Dompet</h1>
          </div>
          <button
            onClick={() => setIsTransferOpen(true)}
            className="p-2 rounded-xl bg-[#131823] border border-gray-800 hover:border-[#6C5CE7]/50 transition-colors"
            aria-label="Transfer Antar Dompet"
          >
            <ArrowRightLeft className="w-4 h-4 text-[#6C5CE7]" />
          </button>
        </div>
      </div>

      {/* Daftar Kartu Dompet */}
      <div className="px-4 py-6 space-y-3">
        {dompets.map((dompet) => {
          const Icon = getIcon(dompet.type);
          const isMain = dompet.id === "1";

          return (
            <Link
              key={dompet.id}
              href={`/dompet/${dompet.id}`}
              className="block p-4 rounded-2xl bg-[#131823] border border-gray-800 hover:border-gray-700 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${dompet.color}20` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: dompet.color }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">{dompet.name}</span>
                      {isMain && (
                        <span className="px-1.5 py-0.5 text-[9px] font-medium bg-[#6C5CE7]/20 text-[#6C5CE7] rounded">
                          Utama
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{formatCurrency(dompet.balance)}</p>
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-[#0B0E14] border border-gray-800 group-hover:border-gray-700 transition-colors">
                  <Pencil className="w-3.5 h-3.5 text-gray-400" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Floating Button + */}
      <button
        onClick={() => setIsTambahOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#6C5CE7] hover:bg-[#5A4AD1] flex items-center justify-center shadow-lg shadow-[#6C5CE7]/30 transition-all active:scale-95 z-50"
        aria-label="Tambah Dompet Baru"
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      {/* Modals */}
      <ModalTambahDompet
        isOpen={isTambahOpen}
        onClose={() => setIsTambahOpen(false)}
        onSave={handleSaveDompet}
      />
      <ModalTransfer
        isOpen={isTransferOpen}
        dompets={dompets}
        onClose={() => setIsTransferOpen(false)}
        onTransfer={handleTransfer}
      />
    </div>
  );
}
