"use client";
import Link from "next/link";


import React, { useState } from "react";
import { Eye, EyeOff, ArrowDownLeft, ArrowUpRight, CheckCircle2, Settings } from "lucide-react";

interface HeaderSaldoProps {
  totalSaldo: number;
  pemasukan: number;
  pengeluaran: number;
  userName?: string;
}

export function HeaderSaldo({
  totalSaldo,
  pemasukan,
  pengeluaran,
  userName = "Pengguna",
}: HeaderSaldoProps) {
  const [showBalance, setShowBalance] = useState(true);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-4">
      {/* User Info Bar */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500 dark:text-gray-400">Selamat Datang,</p>
          <h1 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">{userName}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => alert("Memeriksa sinkronisasi... Data sudah yang terbaru.")}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#10B981]/10 border border-[#10B981]/20 text-[11px] font-medium text-[#10B981] cursor-pointer active:scale-95 hover:bg-[#10B981]/20 transition-all"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Tersinkron</span>
          </button>
          <Link
            href="/pengaturan"
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white dark:bg-[#131823] border border-slate-200 dark:border-gray-800 text-slate-600 dark:text-gray-200 hover:bg-slate-100 dark:hover:bg-gray-800 active:scale-95 transition-all"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </div>
      </div>


      {/* Main Balance Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-white to-slate-100 dark:from-[#131823] dark:to-[#1B2232] border border-slate-200/80 dark:border-gray-800/80 shadow-sm dark:shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-36 h-36 bg-[#6C5CE7]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-gray-400 font-medium tracking-wide">TOTAL SALDO</span>
          <button
            onClick={() => setShowBalance(!showBalance)}
            className="text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-colors p-1"
            aria-label="Toggle Total Saldo"
          >
            {showBalance ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
        </div>

        <h2 className="text-2xl font-extrabold mt-1 tracking-tight text-slate-900 dark:text-white">
          {showBalance ? formatCurrency(totalSaldo) : "••••••••"}
        </h2>

        {/* Cashflow Summary */}
        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-200/80 dark:border-gray-800/70">
          <Link
            href="/riwayat?type=pemasukan"
            className="flex items-center gap-2.5 p-1.5 -m-1.5 rounded-xl hover:bg-slate-200/60 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#10B981]/10 border border-[#10B981]/20 flex items-center justify-center text-[#10B981]">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 dark:text-gray-400 font-medium">Pemasukan</p>
              <p className="text-xs font-bold text-[#10B981]">
                {showBalance ? `+${formatCurrency(pemasukan)}` : "••••••"}
              </p>
            </div>
          </Link>

          <Link
            href="/riwayat?type=pengeluaran"
            className="flex items-center gap-2.5 p-1.5 -m-1.5 rounded-xl hover:bg-slate-200/60 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/20 flex items-center justify-center text-[#EF4444]">
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 dark:text-gray-400 font-medium">Pengeluaran</p>
              <p className="text-xs font-bold text-[#EF4444]">
                {showBalance ? `-${formatCurrency(pengeluaran)}` : "••••••"}
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
