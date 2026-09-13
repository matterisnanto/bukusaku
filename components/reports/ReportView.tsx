"use client";

import React, { useState } from "react";
import { CashflowChart } from "./CashflowChart";
import { FileDown, ExternalLink, TrendingUp, TrendingDown } from "lucide-react";

const categoryBreakdown = [
  { name: "Makanan & Minuman", amount: 1250000, percentage: 45, color: "#6C5CE7" },
  { name: "Transportasi", amount: 450000, percentage: 20, color: "#3B82F6" },
  { name: "Tagihan & Utilitas", amount: 550000, percentage: 25, color: "#F59E0B" },
  { name: "Belanja & Lainnya", amount: 200000, percentage: 10, color: "#EC4899" },
];

export function ReportView() {
  const [period, setPeriod] = useState("Bulanan");

  const totalMasuk = 8900000;
  const totalKeluar = 2450000;
  const labaBersih = totalMasuk - totalKeluar;

  return (
    <div className="flex-1 px-4 py-5 space-y-5 text-white">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-bold">Laporan Alur Kas</h1>
        <div className="flex bg-[#131823] p-1 rounded-xl border border-gray-800 text-[11px]">
          {["Harian", "Mingguan", "Bulanan"].map((item) => (
            <button
              key={item}
              onClick={() => setPeriod(item)}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                period === item ? "bg-[#6C5CE7] text-white font-semibold" : "text-gray-400"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Net Profit Card */}
      <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 space-y-3">
        <span className="text-xs text-gray-400 font-medium">Laba Bersih ({period})</span>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            Rp {labaBersih.toLocaleString("id-ID")}
          </h2>
          <div className="flex items-center gap-1 text-xs font-semibold text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded-full border border-[#10B981]/20">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+24.5%</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-800 text-xs">
          <div>
            <p className="text-[10px] text-gray-400">Total Pemasukan</p>
            <p className="font-semibold text-[#10B981] mt-0.5">
              Rp {totalMasuk.toLocaleString("id-ID")}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-gray-400">Total Pengeluaran</p>
            <p className="font-semibold text-[#EF4444] mt-0.5">
              Rp {totalKeluar.toLocaleString("id-ID")}
            </p>
          </div>
        </div>
      </div>

      {/* Cashflow Chart */}
      <CashflowChart />

      {/* Category Breakdown */}
      <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 space-y-3">
        <h3 className="text-xs font-semibold text-gray-300">Pengeluaran per Kategori</h3>
        <div className="space-y-2.5">
          {categoryBreakdown.map((cat) => (
            <div key={cat.name} className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-300">{cat.name}</span>
                <span className="font-semibold text-white">
                  Rp {cat.amount.toLocaleString("id-ID")} ({cat.percentage}%)
                </span>
              </div>
              <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Export Web Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#6C5CE7]/20 to-[#3B82F6]/20 border border-[#6C5CE7]/30 flex items-center justify-between">
        <div className="space-y-0.5">
          <p className="text-xs font-bold text-white">Cetak Laporan PDF / Excel</p>
          <p className="text-[10px] text-gray-400">Buka di Web Dashboard untuk ekspor lengkap</p>
        </div>
        <button
          onClick={() => alert("Mengunduh Laporan...")}
          className="p-2.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] text-white flex items-center gap-1 text-xs font-semibold shadow-lg"
        >
          <FileDown className="w-4 h-4" />
          <span>Ekspor</span>
        </button>
      </div>
    </div>
  );
}
