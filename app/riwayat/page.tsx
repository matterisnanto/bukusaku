"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Plus, Search, ShoppingBag } from "lucide-react";
import { ModalInputManual } from "@/components/modals/ModalInputManual";
import { ModalEditTransaksi } from "@/components/modals/ModalEditTransaksi";
import { DompetItem } from "@/components/dashboard/DompetSlider";
import { TransactionItem } from "@/components/dashboard/RecentTransactions";


function RiwayatContent() {
  const searchParams = useSearchParams();
  const [filterType, setFilterType] = useState(searchParams.get("type") || "semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [hideAmount, setHideAmount] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);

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
    <div className="flex-1 px-4 py-6 space-y-4 text-white pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 rounded-xl bg-[#131823] border border-gray-800">
            <ArrowLeft className="w-4 h-4 text-gray-300" />
          </Link>
          <h1 className="text-base font-bold">Riwayat Transaksi</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setHideAmount(!hideAmount)} className="p-2 rounded-xl bg-[#131823] border border-gray-800 text-gray-400">
            {hideAmount ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <button onClick={() => setIsModalOpen(true)} className="p-2 rounded-xl bg-[#6C5CE7] text-white">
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
          className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-[#131823] border border-gray-800 text-white"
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
              onClick={() => setSelectedTx(t)}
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

      <ModalEditTransaksi
        isOpen={!!selectedTx}
        transaction={selectedTx}
        dompets={dompets}
        onClose={() => setSelectedTx(null)}
        onSave={(updated) => {
          setTxs((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        }}
        onDelete={(deleted) => {
          setTxs((prev) => prev.filter((t) => t.id !== deleted.id));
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
