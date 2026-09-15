"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, MoreVertical, Eye, EyeOff, ArrowRightLeft, SlidersHorizontal, Plus, CreditCard, Banknote, Wallet, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { DompetItem } from "@/components/dashboard/DompetSlider";
import { TransactionItem } from "@/components/dashboard/RecentTransactions";
import { ModalTransfer } from "@/components/modals/ModalTransfer";
import { ModalPenyesuaianSaldo } from "@/components/modals/ModalPenyesuaianSaldo";
import { ModalInputManual } from "@/components/modals/ModalInputManual";

const dompetsData: DompetItem[] = [
  { id: "1", name: "Dompet Utama", balance: 1000000, type: "cash", color: "#6C5CE7" },
  { id: "2", name: "BCA", balance: 2500000, type: "bank", color: "#3B82F6" },
  { id: "3", name: "GoPay", balance: 500000, type: "ewallet", color: "#10B981" },
];

const txData: TransactionItem[] = [
  { id: "tx-1", category: "makanan", note: "Makan Siang", dompetName: "Dompet Utama", amount: 25000, type: "expense", date: "Hari ini, 12:30" },
  { id: "tx-2", category: "transport", note: "Bensin", dompetName: "Dompet Utama", amount: 50000, type: "expense", date: "Kemarin, 08:15" },
  { id: "tx-3", category: "gaji", note: "Gaji Bulanan", dompetName: "Dompet Utama", amount: 5000000, type: "income", date: "1 Okt, 09:00" },
  { id: "tx-4", category: "belanja", note: "Belanja Harian", dompetName: "BCA", amount: 150000, type: "expense", date: "Kemarin, 17:20" },
];

export default function DetailDompetPage() {
  const { id } = useParams();
  const [dompets, setDompets] = useState<DompetItem[]>(dompetsData);
  const [hideSaldo, setHideSaldo] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isPenyesuaianOpen, setIsPenyesuaianOpen] = useState(false);
  const [isManualOpen, setIsManualOpen] = useState(false);

  const dompet = dompets.find((d) => d.id === id);
  const isMain = dompet?.id === "1";
  const dompetTx = txData.filter((tx) => tx.dompetName === dompet?.name);
  const income = dompetTx.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const expense = dompetTx.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);

  const fmt = (v: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);
  const icon = (t: DompetItem["type"]) => t === "bank" ? CreditCard : t === "cash" ? Banknote : Wallet;

  const handleTransfer = (data: { fromWalletId: string; toWalletId: string; amount: number; adminFee: number; note: string; date: Date }) => {
    setDompets((p) => p.map((d) => {
      if (d.id === data.fromWalletId) return { ...d, balance: d.balance - data.amount - data.adminFee };
      if (d.id === data.toWalletId) return { ...d, balance: d.balance + data.amount };
      return d;
    }));
  };

  const handlePenyesuaian = (data: { dompetId: string; actualBalance: number }) => {
    setDompets((p) => p.map((d) => (d.id === data.dompetId ? { ...d, balance: data.actualBalance } : d)));
  };

  if (!dompet) {
    return (
      <div className="flex-1 min-h-screen flex items-center justify-center text-white">
        <div className="text-center">
          <p className="text-sm text-gray-400">Dompet tidak ditemukan</p>
          <Link href="/dompet" className="text-[#6C5CE7] text-xs mt-2 inline-block">Kembali</Link>
        </div>
      </div>
    );
  }

  const Ico = icon(dompet.type);

  return (
    <div className="flex-1 min-h-screen text-white pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 px-4 py-4 bg-[#0B0E14]/95 backdrop-blur-md border-b border-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dompet" className="p-2 rounded-xl bg-[#131823] border border-gray-800">
              <ArrowLeft className="w-4 h-4 text-gray-300" />
            </Link>
            <h1 className="text-base font-bold">{dompet.name}</h1>
          </div>
          <button className="p-2 rounded-xl bg-[#131823] border border-gray-800" aria-label="Opsi">
            <MoreVertical className="w-4 h-4 text-gray-300" />
          </button>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Kartu Saldo */}
        <div className="p-5 rounded-2xl space-y-4" style={{ backgroundColor: dompet.color }}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <Ico className="w-5 h-5 text-white" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white">{dompet.name}</span>
                {isMain && <span className="px-1.5 py-0.5 text-[9px] font-medium bg-white/20 text-white rounded">Utama</span>}
              </div>
            </div>
            <button onClick={() => setHideSaldo(!hideSaldo)} className="p-1.5 rounded-lg bg-white/20 text-white hover:bg-white/30 transition-colors">
              {hideSaldo ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <div>
            <p className="text-[11px] text-white/80">Saldo Saat Ini</p>
            <p className="text-2xl font-bold text-white mt-1">{hideSaldo ? "••••••••" : fmt(dompet.balance)}</p>
          </div>
        </div>

        {/* 3 Tombol Aksi */}
        <div className="grid grid-cols-3 gap-3">
          <button onClick={() => setIsTransferOpen(true)} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[#131823] border border-gray-800 hover:border-[#6C5CE7]/50 transition-colors">
            <div className="w-10 h-10 rounded-full bg-[#6C5CE7]/20 flex items-center justify-center"><ArrowRightLeft className="w-4 h-4 text-[#6C5CE7]" /></div>
            <span className="text-[10px] font-medium text-gray-300">Transfer</span>
          </button>
          <button onClick={() => setIsPenyesuaianOpen(true)} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[#131823] border border-gray-800 hover:border-[#F59E0B]/50 transition-colors">
            <div className="w-10 h-10 rounded-full bg-[#F59E0B]/20 flex items-center justify-center"><SlidersHorizontal className="w-4 h-4 text-[#F59E0B]" /></div>
            <span className="text-[10px] font-medium text-gray-300">Sesuaikan</span>
          </button>
          <button onClick={() => setIsManualOpen(true)} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[#131823] border border-gray-800 hover:border-[#10B981]/50 transition-colors">
            <div className="w-10 h-10 rounded-full bg-[#10B981]/20 flex items-center justify-center"><Plus className="w-4 h-4 text-[#10B981]" /></div>
            <span className="text-[10px] font-medium text-gray-300">Catat</span>
          </button>
        </div>

        {/* Ringkasan Bulanan */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-[#10B981]/20 flex items-center justify-center"><ArrowDownLeft className="w-3.5 h-3.5 text-[#10B981]" /></div>
              <span className="text-[10px] text-gray-400">Pemasukan Bulan Ini</span>
            </div>
            <p className="text-sm font-bold text-[#10B981]">{fmt(income)}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-[#EF4444]/20 flex items-center justify-center"><ArrowUpRight className="w-3.5 h-3.5 text-[#EF4444]" /></div>
              <span className="text-[10px] text-gray-400">Pengeluaran Bulan Ini</span>
            </div>
            <p className="text-sm font-bold text-[#EF4444]">{fmt(expense)}</p>
          </div>
        </div>

        {/* Riwayat Transaksi */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-white">Riwayat Transaksi</h2>
          {dompetTx.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#131823] border border-gray-800 text-center">
              <p className="text-xs text-gray-400">Belum ada transaksi untuk dompet ini</p>
            </div>
          ) : (
            <div className="space-y-2">
              {dompetTx.map((tx) => (
                <div key={tx.id} className="p-3 rounded-xl bg-[#131823] border border-gray-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-white">{tx.note}</p>
                    <p className="text-[10px] text-gray-400">{tx.date}</p>
                  </div>
                  <p className={`text-xs font-bold ${tx.type === "income" ? "text-[#10B981]" : "text-[#EF4444]"}`}>
                    {tx.type === "income" ? "+" : "-"}{fmt(tx.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <ModalTransfer isOpen={isTransferOpen} dompets={dompets} onClose={() => setIsTransferOpen(false)} onTransfer={handleTransfer} />
      <ModalPenyesuaianSaldo isOpen={isPenyesuaianOpen} dompets={dompets} onClose={() => setIsPenyesuaianOpen(false)} onSave={handlePenyesuaian} />
      <ModalInputManual isOpen={isManualOpen} dompets={dompets} onClose={() => setIsManualOpen(false)} onSave={() => {}} />
    </div>
  );
}
