"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Plus, Search, ShoppingBag } from "lucide-react";
import { ModalInputManual } from "@/components/modals/ModalInputManual";
import { DompetItem } from "@/components/dashboard/DompetSlider";
import { TransactionItem } from "@/components/dashboard/RecentTransactions";


function RiwayatContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [filterType, setFilterType] = useState(searchParams.get("type") || "semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [hideAmount, setHideAmount] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const dompets: DompetItem[] = [
    { id: "1", name: "BCA Utama", balance: 8500000, type: "bank", color: "#3B82F6" },
  ];

  const [txs, setTxs] = useState<TransactionItem[]>([
    { id: "1", category: "makanan", note: "Makan Siang", dompetName: "BCA Utama", amount: 45000, type: "expense", date: "Hari ini" },
    { id: "2", category: "gaji", note: "Freelance", dompetName: "BCA Utama", amount: 3500000, type: "income", date: "Kemarin" },
  ]);


  const filtered = txs.filter((t) => {
    const matchType = filterType === "semua" || (filterType === "pemasukan" && t.type === "income") || (filterType === "pengeluaran" && t.type === "expense");
    const matchSearch = t.note.toLowerCase().includes(searchQuery.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="w-full min-h-screen max-w-md mx-auto bg-[#0B0E14] text-white flex flex-col relative px-4 pt-4 pb-28">
      <div className="sticky top-0 z-20 bg-[#0B0E14]/95 backdrop-blur-md flex items-center justify-between py-3 mb-4 border-b border-gray-800/80 -mx-4 px-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#131823] border border-gray-800 text-gray-200 hover:bg-gray-800 active:scale-95 transition-all">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-base font-semibold text-white tracking-wide truncate max-w-[200px] text-center">Riwayat Transaksi</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setHideAmount(!hideAmount)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#131823] border border-gray-800 text-gray-400">
            {hideAmount ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <button onClick={() => setIsModalOpen(true)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#6C5CE7] text-white">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Cari transaksi..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 mb-2 pr-4 py-2 text-xs rounded-xl bg-[#131823] border border-gray-800 text-white"
        />
      </div>

      <div className="flex gap-2">
        {["semua", "pemasukan", "pengeluaran"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterType(tab)}
            className={`px-3 py-1.5 rounded-xl text-xs capitalize border ${
              filterType === tab ? "bg-[#6C5CE7] border-[#6C5CE7] text-white" : "bg-[#131823] border-gray-800 text-gray-400"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#131823] border border-gray-800 text-center space-y-2 mt-4">
          <Search className="w-6 h-6 text-gray-500 mx-auto" />
          <p className="text-xs font-bold text-gray-300">Belum ada transaksi</p>
        </div>
      ) : (
        <div className="space-y-2 mt-2">
          {filtered.map((t) => (
            <div
              key={t.id}
              onClick={() => router.push(`/edit-transaksi/${t.id}`)}
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#131823] border border-gray-800 cursor-pointer hover:bg-[#131823]/80 active:scale-[0.99] transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gray-800/80 flex items-center justify-center text-gray-300">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{t.note}</p>
                  <p className="text-[10px] text-gray-400">{t.dompetName} • {t.date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-xs font-bold ${t.type === "income" ? "text-[#10B981]" : "text-[#EF4444]"}`}>
                  {hideAmount ? "••••••••" : `${t.type === "income" ? "+" : "-"}Rp ${t.amount.toLocaleString("id-ID")}`}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalInputManual
        isOpen={isModalOpen}
        dompets={dompets}
        onClose={() => setIsModalOpen(false)}
        onSave={(data) => {
          setTxs((prev) => [
            {
              id: Date.now().toString(),
              category: data.category,
              note: data.note || "Transaksi",
              dompetName: dompets[0]?.name || "BCA Utama",
              amount: data.amount,
              type: data.type,
              date: "Hari ini",
            },
            ...prev,
          ]);
        }}
      />

    </div>
  );
}

export default function RiwayatPage() {
  return (
    <Suspense fallback={<div className="p-4 text-xs text-gray-400">Memuat riwayat...</div>}>
      <RiwayatContent />
    </Suspense>
  );
}
