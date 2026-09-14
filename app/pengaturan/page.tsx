"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Shield, DollarSign, Trash2, CheckCircle2, Wallet } from "lucide-react";

export default function PengaturanPage() {
  const [currency, setCurrency] = useState("IDR");
  const [isPinEnabled, setIsPinEnabled] = useState(false);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  return (
    <div className="flex-1 px-4 py-6 space-y-6 text-white pb-12">
      <div className="flex items-center gap-3">
        <Link href="/" className="p-2 rounded-xl bg-[#131823] border border-gray-800">
          <ArrowLeft className="w-4 h-4 text-gray-300" />
        </Link>
        <h1 className="text-base font-bold">Pengaturan & Keamanan</h1>
      </div>

      <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#6C5CE7]/20 flex items-center justify-center text-[#6C5CE7] font-bold">
            BS
          </div>
          <div>
            <h2 className="text-xs font-bold text-white">Akun BukuSaku</h2>
            <p className="text-[11px] text-gray-400">user@bukusaku.app</p>
          </div>
        </div>
        <span className="flex items-center gap-1 text-[10px] text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded-full">
          <CheckCircle2 className="w-3 h-3" /> Cloud Sync
        </span>
      </div>

      <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 space-y-3">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-[#6C5CE7]" />
          <h3 className="text-xs font-bold text-white">Mata Uang</h3>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {["IDR", "USD", "MYR"].map((curr) => (
            <button
              key={curr}
              onClick={() => setCurrency(curr)}
              className={`py-2 rounded-xl text-xs font-semibold border ${
                currency === curr ? "bg-[#6C5CE7] border-[#6C5CE7] text-white" : "bg-[#0B0E14] border-gray-800 text-gray-400"
              }`}
            >
              {curr}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[#131823] border border-gray-800 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#6C5CE7]" />
          <h3 className="text-xs font-bold text-white">Keamanan</h3>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-300">Kunci PIN</span>
          <button
            onClick={() => setIsPinEnabled(!isPinEnabled)}
            className={`w-10 h-5 rounded-full relative transition-colors ${isPinEnabled ? "bg-[#6C5CE7]" : "bg-gray-800"}`}
          >
            <span className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 ${isPinEnabled ? "left-5" : "left-1"}`} />
          </button>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-gray-800">
          <span className="text-xs text-gray-300">Biometrik (Sidik Jari)</span>
          <button
            onClick={() => setIsBiometricEnabled(!isBiometricEnabled)}
            className={`w-10 h-5 rounded-full relative transition-colors ${isBiometricEnabled ? "bg-[#6C5CE7]" : "bg-gray-800"}`}
          >
            <span className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 ${isBiometricEnabled ? "left-5" : "left-1"}`} />
          </button>
        </div>
      </div>

      <Link
        href="/dompet"
        className="p-4 rounded-2xl bg-[#131823] border border-gray-800 flex items-center justify-between hover:border-gray-700 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#6C5CE7]/20 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-[#6C5CE7]" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white">Kelola Dompet</h3>
            <p className="text-[11px] text-gray-400">Lihat, tambah, dan edit dompet Anda</p>
          </div>
        </div>
        <ArrowLeft className="w-4 h-4 text-gray-400 rotate-180" />
      </Link>

      <div className="p-4 rounded-2xl bg-red-950/20 border border-red-900/40 space-y-3">
        <div className="flex items-center gap-2 text-[#EF4444]">
          <Trash2 className="w-4 h-4" />
          <h3 className="text-xs font-bold">Tindakan Bahaya</h3>
        </div>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="w-full py-2.5 rounded-xl bg-red-600/20 border border-red-600/40 text-xs font-bold text-red-400"
        >
          Hapus Semua Riwayat Transaksi
        </button>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-xs rounded-2xl bg-[#131823] border border-gray-800 p-5 space-y-4 text-center">
            <h3 className="text-sm font-bold text-white">Konfirmasi Penghapusan</h3>
            <p className="text-xs text-gray-400">Hapus semua transaksi secara permanen?</p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button onClick={() => setShowDeleteModal(false)} className="py-2 rounded-xl bg-[#0B0E14] text-xs text-gray-300">
                Batal
              </button>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  alert("Data dihapus.");
                }}
                className="py-2 rounded-xl bg-red-600 text-xs font-bold text-white"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
