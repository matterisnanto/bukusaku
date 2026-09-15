"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRightLeft, Plus, CreditCard, Banknote, Wallet, Pencil } from "lucide-react";
import { DompetItem } from "@/components/dashboard/DompetSlider";
import { ModalTambahDompet } from "@/components/modals/ModalTambahDompet";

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

  return (
    <div className="w-full min-h-screen max-w-md mx-auto bg-[#0B0E14] text-white flex flex-col relative px-4 pt-4 pb-28">
      <div className="sticky top-0 z-20 bg-[#0B0E14]/95 backdrop-blur-md flex items-center justify-between py-3 mb-4 border-b border-gray-800/80 -mx-4 px-4">
        <Link
          href="/"
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#131823] border border-gray-800 text-gray-200 hover:bg-gray-800 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-base font-semibold text-white tracking-wide truncate max-w-[200px] text-center">Kelola Dompet</h1>
        <Link
          href="/transfer"
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#131823] border border-gray-800 text-[#6C5CE7] hover:border-[#6C5CE7]/50 active:scale-95 transition-all"
          aria-label="Transfer Antar Dompet"
        >
          <ArrowRightLeft className="w-4 h-4" />
        </Link>
      </div>

      <div className="space-y-3">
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

      <button
        onClick={() => setIsTambahOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#6C5CE7] hover:bg-[#5A4AD1] flex items-center justify-center shadow-lg shadow-[#6C5CE7]/30 transition-all active:scale-95 z-50"
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      <ModalTambahDompet
        isOpen={isTambahOpen}
        onClose={() => setIsTambahOpen(false)}
        onSave={handleSaveDompet}
      />
    </div>
  );
}
