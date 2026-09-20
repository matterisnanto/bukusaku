"use client";

import React from "react";
import Link from "next/link";
import { PiggyBank, ChevronRight } from "lucide-react";

interface SavingsGoalWidgetProps {
  totalCurrent: number;
  goalCount: number;
}

export function SavingsGoalWidget({ totalCurrent, goalCount }: SavingsGoalWidgetProps) {
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <Link
      href="/target-tabungan"
      className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#131823] border border-slate-200/80 dark:border-gray-800/80 shadow-sm dark:shadow-none hover:border-slate-300 dark:hover:border-gray-700 transition-all active:scale-[0.98]"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#6C5CE7]/10 border border-[#6C5CE7]/20 flex items-center justify-center">
          <PiggyBank className="w-5 h-5 text-[#6C5CE7]" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">Target Tabungan</p>
          <p className="text-[11px] text-slate-500 dark:text-gray-400 font-medium mt-0.5">
            {goalCount > 0 ? formatCurrency(totalCurrent) : "Belum ada target"}
          </p>
        </div>
      </div>
      {goalCount > 0 ? (
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full dark:bg-[#0B0E14] bg-slate-100 dark:border-gray-800 border-slate-200 border text-[11px] font-bold dark:text-gray-200 text-slate-700">
          <span>{goalCount} Target</span>
          <ChevronRight className="w-3 h-3" />
        </div>
      ) : (
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full dark:bg-[#0B0E14] bg-slate-100 dark:border-gray-800 border-slate-200 border text-[10px] font-medium dark:text-gray-400 text-slate-500">
          Mulai <ChevronRight className="w-3 h-3" />
        </div>
      )}
    </Link>
  );
}
