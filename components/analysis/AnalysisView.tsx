"use client";

import React from "react";
import { Sparkles, AlertTriangle, TrendingUp, Bell, CheckCircle2, ShieldCheck } from "lucide-react";

export function AnalysisView() {
  const alerts = [
    {
      id: "1",
      title: "Pola Belanja Naik 160%",
      desc: "Pengeluaran kuliner Anda kemarin 160% lebih tinggi dibandingkan rata-rata harian minggu lalu.",
      level: "warning",
      icon: AlertTriangle,
      color: "border-amber-500/30 bg-amber-500/10 text-amber-500",
    },
    {
      id: "2",
      title: "Arus Kas Bulanan Aman",
      desc: "Rasio tabungan Anda saat ini berada di angka 42% dari total pemasukan. Kondisi sangat sehat.",
      level: "success",
      icon: CheckCircle2,
      color: "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]",
    },
    {
      id: "3",
      title: "Evaluasi Langganan Digital",
      desc: "Ditemukan 3 transaksi rutin bulanan senilai Rp 215.000 yang jarang terpakai.",
      level: "info",
      icon: Bell,
      color: "border-[#6C5CE7]/30 bg-[#6C5CE7]/10 text-[#6C5CE7]",
    },
  ];

  return (
    <div className="flex-1 px-4 py-5 space-y-5 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#6C5CE7]" />
          <h1 className="text-base font-bold">Analisis Finansial AI</h1>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#6C5CE7]/15 border border-[#6C5CE7]/30 text-[#6C5CE7] font-semibold">
          Auto-Insight
        </span>
      </div>

      {/* Health Indicator Card */}
      <div className="p-5 rounded-2xl bg-[#131823] border border-gray-800 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-medium">Status Kesehatan Keuangan</p>
            <h2 className="text-lg font-extrabold text-[#10B981] mt-0.5">Sangat Sehat (Skor 88/100)</h2>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#10B981]/10 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
          <div className="bg-[#10B981] h-full w-[88%] rounded-full" />
        </div>

        <p className="text-[11px] text-gray-400">
          Pemasukan bulanan mencukupi kebutuhan pokok dan target investasi berjalan optimal.
        </p>
      </div>

      {/* Alert Feed */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold text-gray-300">Pemberitahuan Cerdas</h3>
        <div className="space-y-2">
          {alerts.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-[#131823] border border-gray-800 flex items-start gap-3"
              >
                <div className={`p-2 rounded-lg border shrink-0 mt-0.5 ${item.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-xs font-semibold text-white">{item.title}</h4>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
