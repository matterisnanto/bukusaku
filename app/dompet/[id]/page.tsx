"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MoreVertical, Eye, EyeOff, ArrowRightLeft, SlidersHorizontal, Plus, CreditCard, Banknote, Wallet, ArrowDownLeft, ArrowUpRight, Trash2 } from "lucide-react";
import { DompetItem } from "@/lib/types/database";
import { ModalPenyesuaianSaldo } from "@/components/modals/ModalPenyesuaianSaldo";
import { ModalInputManual } from "@/components/modals/ModalInputManual";
import { useSupabaseData } from "@/hooks/useSupabaseData";

export default function DetailDompetPage() {
  const { id } = useParams();
  const router = useRouter();
  const { dompets, transactions, updateDompetBalance, addTransaction, deleteWallet } = useSupabaseData();
  const [hideSaldo, setHideSaldo] = useState(false);
  const [isPenyesuaianOpen, setIsPenyesuaianOpen] = useState(false);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const dompet = dompets.find((d) => d.id === id);
  const isMain = dompet?.is_primary;
  const dompetTx = transactions.filter((tx) => (tx as any).wallet_id === id);
  const income = dompetTx.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const expense = dompetTx.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);

  const fmt = (v: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);
  const icon = (t: DompetItem["type"]) => t === "bank" ? CreditCard : t === "cash" ? Banknote : Wallet;

  const handlePenyesuaian = async (data: { dompetId: string; actualBalance: number }) => {
    await updateDompetBalance(data.dompetId, data.actualBalance);
    setIsPenyesuaianOpen(false);
  };

  const handleDeleteWallet = async () => {
    setIsDeleting(true);
    try {
      await deleteWallet(id as string);
      setIsDeleteModalOpen(false);
      router.push("/dompet");
    } catch (err) {
      alert("Gagal menghapus dompet: " + (err instanceof Error ? err.message : String(err)));
    } finally {
      setIsDeleting(false);
    }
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
    <div className="w-full min-h-screen max-w-md mx-auto bg-[#0B0E14] text-white flex flex-col relative px-4 pt-4 pb-28">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-[#0B0E14]/95 backdrop-blur-md flex items-center justify-between py-3 mb-4 border-b border-gray-800/80 -mx-4 px-4">
        <Link href="/dompet" className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#131823] border border-gray-800 text-gray-200 hover:bg-gray-800 active:scale-95 transition-all">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-base font-semibold text-white tracking-wide truncate max-w-[200px] text-center">{dompet.name}</h1>
        <button className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#131823] border border-gray-800 text-gray-200 hover:bg-gray-800 active:scale-95 transition-all">
          <MoreVertical className="w-4 h-4" />
        </button>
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
          <Link href="/transfer" className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[#131823] border border-gray-800 hover:border-[#6C5CE7]/50 transition-colors">
            <div className="w-10 h-10 rounded-full bg-[#6C5CE7]/20 flex items-center justify-center"><ArrowRightLeft className="w-4 h-4 text-[#6C5CE7]" /></div>
            <span className="text-[10px] font-medium text-gray-300">Transfer</span>
          </Link>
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

        {/* Hapus Dompet */}
        {!isMain && (
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            className="w-full py-3 rounded-xl bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/20 font-medium text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            <Trash2 className="w-4 h-4" />
            Hapus Dompet
          </button>
        )}
      </div>

      {/* Modals */}
      <ModalPenyesuaianSaldo isOpen={isPenyesuaianOpen} dompets={dompets} onClose={() => setIsPenyesuaianOpen(false)} onSave={handlePenyesuaian} />
      <ModalInputManual isOpen={isManualOpen} dompets={dompets} onClose={() => setIsManualOpen(false)} onSave={async (tx: any) => {
        await addTransaction({ wallet_id: id as string, category: tx.category, note: tx.note, amount: tx.amount, type: tx.type === "income" ? "pemasukan" : "pengeluaran" });
        setIsManualOpen(false);
      }} />

      {/* Modal Konfirmasi Hapus Dompet */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#131823] border border-gray-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Hapus Dompet</h3>
                <p className="text-[10px] text-gray-400 mt-0.5">Tindakan ini tidak dapat dibatalkan</p>
              </div>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Apakah Anda yakin ingin menghapus dompet <span className="font-bold text-white">{dompet?.name}</span>? Seluruh riwayat transaksi terkait dompet ini akan ikut terhapus.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                disabled={isDeleting}
                className="flex-1 py-3 rounded-xl bg-[#0B0E14] border border-gray-800 text-gray-300 text-xs font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleDeleteWallet}
                disabled={isDeleting}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white text-xs font-semibold hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
