"use client";

import React, { useState, useMemo } from "react";
import { CashflowChart } from "./CashflowChart";
import { FileDown, TrendingUp } from "lucide-react";
import { DompetItem, TransactionItem } from "@/lib/types/database";
import { getSummaryRange, inRange, ReportPeriod, txDate } from "@/lib/reportPeriod";

interface ReportViewProps {
  transactions: TransactionItem[];
  wallets: DompetItem[];
}

const CAT_COLORS: Record<string, string> = {
  "Makanan": "#6C5CE7", "Transportasi": "#3B82F6", "Tagihan": "#F59E0B",
  "Belanja": "#EC4899", "Gaji": "#10B981", "Investasi": "#06B6D4", "Hiburan": "#8B5CF6",
};
function getCatColor(name: string): string {
  const keys = Object.keys(CAT_COLORS);
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return CAT_COLORS[name] || CAT_COLORS[keys[Math.abs(hash) % keys.length]] || "#6C5CE7";
}

export function ReportView({ transactions, wallets }: ReportViewProps) {
  const [period, setPeriod] = useState<ReportPeriod>("Bulanan");
  const [selectedWalletId, setSelectedWalletId] = useState<string>("all");

  // Wallet-filtered data (all dates) — used for the chart buckets.
  const walletData = useMemo(() => {
    if (selectedWalletId === "all") return transactions;
    return transactions.filter((tx) => tx.wallet_id === selectedWalletId);
  }, [transactions, selectedWalletId]);

  // Wallet + period filtered data — drives summary, category breakdown, detail list.
  const filteredData = useMemo(() => {
    const { start, end } = getSummaryRange(period);
    return walletData.filter((tx) => inRange(txDate(tx), start, end));
  }, [walletData, period]);

  const totalMasuk = useMemo(
    () => filteredData.filter((t) => t.type === "income").reduce((a, c) => a + Number(c.amount), 0),
    [filteredData]
  );
  const totalKeluar = useMemo(
    () => filteredData.reduce((acc, t) => {
      if (t.type === "expense") return acc + Number(t.amount);
      if (t.type === "transfer") return acc + Number(t.adminFee || 0);
      return acc;
    }, 0),
    [filteredData]
  );
  const labaBersih = totalMasuk - totalKeluar;

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    
    filteredData.forEach((tx) => {
      if (tx.type === "expense") {
        map[tx.category] = (map[tx.category] || 0) + Number(tx.amount);
      } else if (tx.type === "transfer" && (tx.adminFee || 0) > 0) {
        const catName = "Biaya Transfer";
        map[catName] = (map[catName] || 0) + Number(tx.adminFee || 0);
      }
    });

    const total = Object.values(map).reduce((a, b) => a + b, 0);

    return Object.entries(map)
      .map(([name, amount]) => ({ name, amount, percentage: total > 0 ? Math.round((amount / total) * 100) : 0, color: getCatColor(name) }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredData]);

  const groupedTx = useMemo(() => {
    const map = new Map<string, TransactionItem[]>();
    filteredData.forEach((tx) => {
      const d = txDate(tx);
      const label = d.getTime() > 0
        ? d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
        : "Tanpa Tanggal";
      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(tx);
    });
    return Array.from(map.entries()).sort((a, b) => {
      const da = a[1][0] ? txDate(a[1][0]).getTime() : 0;
      const db = b[1][0] ? txDate(b[1][0]).getTime() : 0;
      return db - da;
    });
  }, [filteredData]);

  const fmt = (v: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

  return (
    <div className="flex-1 px-4 py-5 space-y-5 text-white">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-bold">Laporan Kas</h1>
        <div className="flex bg-[#131823] p-1 rounded-xl border border-gray-800 text-[11px]">
          {(["Harian", "Mingguan", "Bulanan"] as const).map((item) => (
            <button key={item} onClick={() => setPeriod(item)} className={`px-2.5 py-1 rounded-lg transition-all ${period === item ? "bg-[#6C5CE7] text-white font-semibold" : "text-gray-400"}`}>
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Wallet Filter */}
      <select value={selectedWalletId} onChange={(e) => setSelectedWalletId(e.target.value)} className="w-full bg-[#131823] border border-gray-800 rounded-xl p-2 text-sm text-white appearance-none">
        <option value="all">Semua Dompet</option>
        {wallets.map((w) => (<option key={w.id} value={w.id}>{w.name}</option>))}
      </select>

      {/* Laba Bersih Card */}
      <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 space-y-3">
        <span className="text-xs text-gray-400 font-medium">Laba Bersih ({period})</span>
        <div className="flex items-center justify-between">
          <h2 className={`text-xl font-bold ${labaBersih >= 0 ? "text-[#10B981]" : "text-[#EF4444]"}`}>{fmt(labaBersih)}</h2>
          {labaBersih >= 0 ? (
            <div className="flex items-center gap-1 text-xs font-semibold text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded-full border border-[#10B981]/20"><TrendingUp className="w-3.5 h-3.5" /><span>Surplus</span></div>
          ) : (
            <div className="flex items-center gap-1 text-xs font-semibold text-[#EF4444] bg-[#EF4444]/10 px-2 py-0.5 rounded-full border border-[#EF4444]/20"><span>Defisit</span></div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-800 text-xs">
          <div><p className="text-[10px] text-gray-400">Total Pemasukan</p><p className="font-semibold text-[#10B981] mt-0.5">{fmt(totalMasuk)}</p></div>
          <div><p className="text-[10px] text-gray-400">Total Pengeluaran</p><p className="font-semibold text-[#EF4444] mt-0.5">{fmt(totalKeluar)}</p></div>
        </div>
      </div>

      {/* Cashflow Chart */}
      <CashflowChart data={walletData} period={period} />

      {/* Category Breakdown */}
      <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 space-y-3">
        <h3 className="text-xs font-semibold text-gray-300">Pengeluaran per Kategori</h3>
        <div className="space-y-2.5">
          {categoryBreakdown.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-2">Belum ada data pengeluaran</p>
          ) : categoryBreakdown.map((cat) => (
            <div key={cat.name} className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-300">{cat.name}</span>
                <span className="font-semibold text-white">{fmt(cat.amount)} ({cat.percentage}%)</span>
              </div>
              <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rincian Catatan */}
      <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 space-y-4">
        <h3 className="text-xs font-semibold text-gray-300">Rincian Catatan</h3>
        {groupedTx.length === 0 ? (
          <p className="text-xs text-gray-500 text-center py-4">Belum ada transaksi</p>
        ) : groupedTx.map(([dateLabel, txs]) => (
          <div key={dateLabel} className="space-y-2">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">{dateLabel}</p>
            {txs.map((tx) => {
              const isIncome = tx.type === "income";
              const isTransfer = tx.type === "transfer";
              const displayAmount = isTransfer ? (tx.adminFee || 0) : tx.amount;
              const targetWallet = isTransfer ? wallets.find(w => w.id === tx.target_wallet_id) : null;
              const displayCategory = isTransfer ? `Transfer ke ${targetWallet?.name || "Dompet"}` : tx.category;

              return (
                <div key={tx.id} className="flex items-center justify-between py-1.5 border-b border-gray-800/50 last:border-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isIncome ? "bg-[#10B981]/10" : "bg-[#EF4444]/10"}`}>
                      <span className="text-xs">{isIncome ? "↑" : (isTransfer && displayAmount === 0 ? "⇄" : "↓")}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white truncate">{displayCategory}</p>
                      <p className="text-[10px] text-gray-500 truncate">{tx.note || "-"}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold flex-shrink-0 ml-2 ${isIncome ? "text-[#10B981]" : "text-[#EF4444]"}`}>
                    {isIncome ? "+" : "-"}{fmt(Number(displayAmount))}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Export */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#6C5CE7]/20 to-[#3B82F6]/20 border border-[#6C5CE7]/30 flex items-center justify-between">
        <div className="space-y-0.5">
          <p className="text-xs font-bold text-white">Cetak Laporan PDF / Excel</p>
          <p className="text-[10px] text-gray-400">Buka di Web Dashboard untuk ekspor lengkap</p>
        </div>
        <button onClick={() => alert("Mengunduh Laporan...")} className="p-2.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] text-white flex items-center gap-1 text-xs font-semibold shadow-lg">
          <FileDown className="w-4 h-4" /><span>Ekspor</span>
        </button>
      </div>
    </div>
  );
}
