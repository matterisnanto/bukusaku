"use client";

import React, { useState } from "react";
import { Flame, Coffee, Clock, Users, DollarSign } from "lucide-react";

export function RealityCheckView() {
  const [activeTab, setActiveTab] = useState<"finansial" | "kebiasaan">("finansial");

  const [jajanHarian, setJajanHarian] = useState(30000);
  const jajan1Tahun = jajanHarian * 365;
  const jajan5Tahun = jajanHarian * 365 * 5;

  const [gajiBulanan, setGajiBulanan] = useState(6000000);
  const [jamKerjaPerHari, setJamKerjaPerHari] = useState(8);
  const gajiPerJam = Math.round(gajiBulanan / (22 * (jamKerjaPerHari || 1)));

  const [screenTime, setScreenTime] = useState(6);
  const tahunHabis = ((screenTime / 24) * 70).toFixed(1);

  const [totalBill, setTotalBill] = useState(250000);
  const [orang, setOrang] = useState(4);
  const perOrang = Math.round(totalBill / (orang || 1));

  return (
    <div className="flex-1 px-4 py-5 space-y-5 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-amber-500" />
          <h1 className="text-base font-bold">Reality Check</h1>
        </div>
        <div className="flex bg-[#131823] p-1 rounded-xl border border-gray-800 text-[11px]">
          <button
            onClick={() => setActiveTab("finansial")}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              activeTab === "finansial" ? "bg-[#6C5CE7] text-white font-semibold" : "text-gray-400"
            }`}
          >
            Finansial
          </button>
          <button
            onClick={() => setActiveTab("kebiasaan")}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              activeTab === "kebiasaan" ? "bg-[#6C5CE7] text-white font-semibold" : "text-gray-400"
            }`}
          >
            Kebiasaan
          </button>
        </div>
      </div>

      {activeTab === "finansial" ? (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 space-y-3">
            <div className="flex items-center gap-2 text-amber-400">
              <Coffee className="w-4 h-4" />
              <h3 className="text-xs font-bold text-white">Audit Jajanan Harian</h3>
            </div>
            <input
              type="number"
              value={jajanHarian}
              onChange={(e) => setJajanHarian(Number(e.target.value) || 0)}
              className="w-full px-3 py-1.5 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white"
            />
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-800 text-xs">
              <div className="p-2.5 rounded-xl bg-[#0B0E14]">
                <p className="text-[10px] text-gray-400">1 Tahun</p>
                <p className="font-bold text-[#EF4444] mt-0.5">Rp {jajan1Tahun.toLocaleString("id-ID")}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0B0E14]">
                <p className="text-[10px] text-gray-400">5 Tahun</p>
                <p className="font-bold text-[#EF4444] mt-0.5">Rp {jajan5Tahun.toLocaleString("id-ID")}</p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 space-y-2">
            <div className="flex items-center gap-2 text-[#6C5CE7]">
              <DollarSign className="w-4 h-4" />
              <h3 className="text-xs font-bold text-white">Nilai Jam Kerja Gaji</h3>
            </div>
            <div className="p-3 rounded-xl bg-[#6C5CE7]/10 border border-[#6C5CE7]/30 text-center">
              <p className="text-base font-extrabold text-[#6C5CE7]">
                Rp {gajiPerJam.toLocaleString("id-ID")} / jam
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 space-y-2">
            <div className="flex items-center gap-2 text-[#10B981]">
              <Users className="w-4 h-4" />
              <h3 className="text-xs font-bold text-white">Split Bill</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 flex justify-between items-center text-xs">
              <span className="text-gray-300 font-medium">Per Orang:</span>
              <span className="font-bold text-[#10B981]">Rp {perOrang.toLocaleString("id-ID")}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 space-y-4">
          <div className="flex items-center gap-2 text-rose-400">
            <Clock className="w-4 h-4" />
            <h3 className="text-xs font-bold text-white">Realita Screen Time HP</h3>
          </div>
          <input
            type="number"
            value={screenTime}
            onChange={(e) => setScreenTime(Number(e.target.value) || 0)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white"
          />
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-center space-y-1">
            <p className="text-[11px] text-gray-300">Estimasi umur habis di layar ponsel:</p>
            <p className="text-2xl font-black text-rose-400">{tahunHabis} Tahun</p>
          </div>
        </div>
      )}
    </div>
  );
}
