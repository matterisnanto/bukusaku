"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Utensils,
  Car,
  DollarSign,
  TrendingUp,
  HelpCircle,
  LucideIcon,
  Eye,
  EyeOff,
} from "lucide-react";


export interface TransactionItem {
  id: string;
  category: string;
  note: string;
  dompetName: string;
  amount: number;
  type: "income" | "expense" | "transfer" | "adjustment";
  date: string;
}

interface RecentTransactionsProps {
  transactions: TransactionItem[];
  onViewAll?: () => void;
  onTransactionClick?: (tx: TransactionItem) => void;
}


const categoryIcons: Record<string, LucideIcon> = {
  makanan: Utensils,
  kuliner: Utensils,
  belanja: ShoppingBag,
  transport: Car,
  gaji: DollarSign,
  investasi: TrendingUp,
};

export function RecentTransactions({
  transactions,
  onViewAll,
  onTransactionClick,
}: RecentTransactionsProps) {
  const [hideRecent, setHideRecent] = useState(false);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-semibold text-slate-600 dark:text-gray-300">Transaksi Terbaru</h3>
          <button
            onClick={() => setHideRecent(!hideRecent)}
            className="text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            aria-label="Toggle Nominal Transaksi Terbaru"
          >
            {hideRecent ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>
        {onViewAll ? (
          <button
            onClick={onViewAll}
            className="text-[11px] font-medium text-[#6C5CE7] hover:underline"
          >
            Lihat Semua
          </button>
        ) : (
          <Link
            href="/riwayat"
            className="text-[11px] font-medium text-[#6C5CE7] hover:underline"
          >
            Lihat Semua
          </Link>
        )}
      </div>

      {transactions.length === 0 ? (
        <div className="p-5 rounded-xl bg-white dark:bg-[#131823] border border-slate-200/80 dark:border-gray-800/80 text-center">
          <p className="text-xs text-slate-500 dark:text-gray-400">Belum ada transaksi.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => {
            const Icon =
              categoryIcons[tx.category.toLowerCase()] || HelpCircle;
            const isIncome = tx.type === "income";

            return (
              <div
                key={tx.id}
                onClick={() => onTransactionClick?.(tx)}
                className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-[#131823] border border-slate-200/80 dark:border-gray-800/80 hover:border-slate-300 dark:hover:border-gray-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#131823]/80 shadow-sm dark:shadow-none active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-gray-800/80 flex items-center justify-center text-slate-500 dark:text-gray-300">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
                      {tx.note || tx.category}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-gray-400 mt-0.5">
                      {tx.dompetName} • {tx.date}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-xs font-bold ${
                      isIncome ? "text-[#10B981]" : "text-[#EF4444]"
                    }`}
                  >
                    {hideRecent
                      ? "••••••••"
                      : `${isIncome ? "+" : "-"}${formatCurrency(tx.amount)}`}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-gray-400 capitalize">{tx.category}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
