"use client";

import React from "react";
import { useState } from "react";
import Link from "next/link";

import { Wallet, Plus, CreditCard, Banknote, Eye, EyeOff } from "lucide-react";


export interface DompetItem {
  id: string;
  name: string;
  balance: number;
  type: "bank" | "cash" | "ewallet";
  color: string;
}

interface DompetSliderProps {
  dompetList: DompetItem[];
  onAddDompet?: () => void;
}

export function DompetSlider({ dompetList, onAddDompet }: DompetSliderProps) {
  const [hideDompet, setHideDompet] = useState(false);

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

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-semibold text-slate-600 dark:text-gray-300">Dompet Saya</h3>
          <button
            onClick={() => setHideDompet(!hideDompet)}
            className="text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            aria-label="Toggle Saldo Dompet"
          >
            {hideDompet ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>
        <Link
          href="/dompet"
          className="text-[11px] font-medium text-[#6C5CE7] hover:underline flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Kelola
        </Link>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4">
        {dompetList.map((item) => {
          const Icon = getIcon(item.type);
          return (
            <Link
              key={item.id}
              href={`/dompet/${item.id}`}
              className="min-w-[140px] p-3.5 rounded-xl bg-white dark:bg-[#131823] border border-slate-200/80 dark:border-gray-800/80 shrink-0 flex flex-col justify-between space-y-3 hover:border-slate-300 dark:hover:border-gray-700 shadow-sm dark:shadow-none transition-colors"
              style={{ borderLeftColor: item.color, borderLeftWidth: "4px" }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-gray-200 truncate">{item.name}</span>
                <Icon className="w-4 h-4 text-slate-400 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 dark:text-gray-400 font-medium">Saldo</p>
                <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                  {hideDompet ? "••••••••" : formatCurrency(item.balance)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
