"use client";

import { useState } from "react";
import { BottomNav, TabType } from "@/components/layout/BottomNav";
import { Mic, Plus, Wallet, Sparkles } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("beranda");

  return (
    <div className="flex flex-col flex-1 w-full min-h-screen text-white">
      {activeTab === "beranda" && (
        <div className="flex-1 px-4 py-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Selamat Datang,</p>
              <h1 className="text-lg font-bold text-white">Catat-in App</h1>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#131823] border border-gray-800 flex items-center justify-center text-sm font-semibold text-[#6C5CE7]">
              CI
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#131823] border border-gray-800 relative overflow-hidden">
            <p className="text-xs text-gray-400 font-medium">Total Saldo Aktif</p>
            <h2 className="text-2xl font-bold mt-1 tracking-tight text-white">
              Rp 12.500.000
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <button className="flex flex-col items-center p-3 rounded-xl bg-[#131823] border border-gray-800">
              <div className="w-10 h-10 rounded-full bg-[#6C5CE7]/10 flex items-center justify-center text-[#6C5CE7] mb-2">
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-gray-300">Catat</span>
            </button>
            <button className="flex flex-col items-center p-3 rounded-xl bg-[#131823] border border-gray-800">
              <div className="w-10 h-10 rounded-full bg-[#10B981]/10 flex items-center justify-center text-[#10B981] mb-2">
                <Wallet className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-gray-300">Transfer</span>
            </button>
            <button className="flex flex-col items-center p-3 rounded-xl bg-[#131823] border border-gray-800">
              <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 mb-2">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-gray-300">Scan</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === "laporan" && (
        <div className="flex-1 px-4 py-6">
          <h1 className="text-lg font-bold">Laporan Keuangan</h1>
        </div>
      )}

      {activeTab === "suara" && (
        <div className="flex-1 px-4 py-6 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 rounded-full bg-[#6C5CE7]/20 border-2 border-[#6C5CE7] flex items-center justify-center mb-4">
            <Mic className="w-10 h-10 text-[#6C5CE7]" />
          </div>
          <h2 className="text-lg font-bold">Pencatatan Suara AI</h2>
        </div>
      )}

      {activeTab === "analisis" && (
        <div className="flex-1 px-4 py-6">
          <h1 className="text-lg font-bold">Analisis Finansial AI</h1>
        </div>
      )}

      {activeTab === "realita" && (
        <div className="flex-1 px-4 py-6">
          <h1 className="text-lg font-bold">Reality Check</h1>
        </div>
      )}

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

