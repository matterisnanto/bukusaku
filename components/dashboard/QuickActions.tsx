"use client";

import React from "react";
import { ArrowLeftRight, FileText, Send, ScanLine, Plus } from "lucide-react";

import Link from "next/link";

interface QuickActionsProps {
  onScanClick: () => void;
  onManualClick: () => void;
  onTelegramClick: () => void;
}

export function QuickActions({
  onScanClick,
  onManualClick,
  onTelegramClick,
}: QuickActionsProps) {
  const actions = [
    {
      id: "transfer",
      label: "Transfer",
      icon: ArrowLeftRight,
      color: "bg-[#6C5CE7]/10 text-[#6C5CE7] border-[#6C5CE7]/20",
      onClick: undefined as (() => void) | undefined,
      href: "/transfer",
    },
    {
      id: "scan",
      label: "Scan Struk",
      icon: ScanLine,
      color: "bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20",
      onClick: onScanClick,
    },
    {
      id: "manual",
      label: "Input Manual",
      icon: Plus,
      color: "bg-[#6C5CE7]/10 text-[#6C5CE7] border-[#6C5CE7]/20",
      href: "/transaksi/tambah",
    },
    {
      id: "telegram",
      label: "Telegram",
      icon: Send,
      color: "bg-sky-500/10 text-sky-400 border-sky-500/20",
      onClick: onTelegramClick,
    },
  ];

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-slate-600 dark:text-gray-300">Aksi Cepat</h3>
      <div className="grid grid-cols-4 gap-2.5">
        {actions.map((act) => {
          const Icon = act.icon;
          const btnContent = (
            <>
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1.5 border transition-transform group-hover:scale-105 ${act.color}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-medium text-slate-600 dark:text-gray-300 truncate w-full text-center">
                {act.label}
              </span>
            </>
          );

          if (act.href) {
            return (
              <Link
                key={act.id}
                href={act.href}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white dark:bg-[#131823] border border-slate-200/80 dark:border-gray-800/80 hover:border-slate-300 dark:hover:border-gray-700 shadow-sm dark:shadow-none transition-all group focus:outline-none"
              >
                {btnContent}
              </Link>
            );
          }

          return (
            <button
              key={act.id}
              onClick={act.onClick}
              className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white dark:bg-[#131823] border border-slate-200/80 dark:border-gray-800/80 hover:border-slate-300 dark:hover:border-gray-700 shadow-sm dark:shadow-none transition-all group focus:outline-none"
            >
              {btnContent}
            </button>
          );
        })}
      </div>
    </div>
  );
}
