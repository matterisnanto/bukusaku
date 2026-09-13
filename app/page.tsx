"use client";

import { useState } from "react";
import { BottomNav, TabType } from "@/components/layout/BottomNav";
import { HeaderSaldo } from "@/components/dashboard/HeaderSaldo";
import { DompetSlider, DompetItem } from "@/components/dashboard/DompetSlider";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RecentTransactions, TransactionItem } from "@/components/dashboard/RecentTransactions";
import { ModalTambahDompet } from "@/components/modals/ModalTambahDompet";
import { ModalPenyesuaianSaldo } from "@/components/modals/ModalPenyesuaianSaldo";
import { ModalTransfer } from "@/components/modals/ModalTransfer";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("beranda");
  const [dompets, setDompets] = useState<DompetItem[]>([
    { id: "1", name: "BCA Utama", balance: 8500000, type: "bank", color: "#3B82F6" },
    { id: "2", name: "Kas Tunai", balance: 1200000, type: "cash", color: "#10B981" },
    { id: "3", name: "GoPay / OVO", balance: 2800000, type: "ewallet", color: "#6C5CE7" },
  ]);

  const [transactions] = useState<TransactionItem[]>([
    { id: "tx-1", category: "makanan", note: "Makan Siang Resto", dompetName: "GoPay / OVO", amount: 45000, type: "expense", date: "Hari ini, 12:30" },
    { id: "tx-2", category: "gaji", note: "Project Freelance Web", dompetName: "BCA Utama", amount: 3500000, type: "income", date: "Kemarin, 16:00" },
    { id: "tx-3", category: "transport", note: "Bensin & Parkir", dompetName: "Kas Tunai", amount: 35000, type: "expense", date: "11 Sep, 09:15" },
  ]);

  const [isTambahDompetOpen, setIsTambahDompetOpen] = useState(false);
  const [isPenyesuaianOpen, setIsPenyesuaianOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);

  const totalSaldo = dompets.reduce((acc, curr) => acc + curr.balance, 0);

  const handleAddDompet = (newDompet: { name: string; balance: number; color: string }) => {
    setDompets((prev) => [
      ...prev,
      { id: Date.now().toString(), name: newDompet.name, balance: newDompet.balance, type: "bank", color: newDompet.color },
    ]);
  };

  const handleTransfer = (data: { fromWalletId: string; toWalletId: string; amount: number; adminFee: number }) => {
    setDompets((prev) =>
      prev.map((d) => {
        if (d.id === data.fromWalletId) return { ...d, balance: d.balance - data.amount - data.adminFee };
        if (d.id === data.toWalletId) return { ...d, balance: d.balance + data.amount };
        return d;
      })
    );
  };

  const handleAdjustment = (data: { dompetId: string; actualBalance: number }) => {
    setDompets((prev) =>
      prev.map((d) => (d.id === data.dompetId ? { ...d, balance: data.actualBalance } : d))
    );
  };

  return (
    <div className="flex flex-col flex-1 w-full min-h-screen text-white">
      {activeTab === "beranda" && (
        <div className="flex-1 px-4 py-5 space-y-6">
          <HeaderSaldo totalSaldo={totalSaldo} pemasukan={5200000} pengeluaran={2450000} />
          <DompetSlider dompetList={dompets} onAddDompet={() => setIsTambahDompetOpen(true)} />
          <QuickActions
            onTransferClick={() => setIsTransferOpen(true)}
            onScanClick={() => setActiveTab("suara")}
            onExportPdfClick={() => setIsPenyesuaianOpen(true)}
            onTelegramClick={() => {}}
          />
          <RecentTransactions transactions={transactions} />
        </div>
      )}

      <ModalTambahDompet isOpen={isTambahDompetOpen} onClose={() => setIsTambahDompetOpen(false)} onSave={handleAddDompet} />
      <ModalPenyesuaianSaldo isOpen={isPenyesuaianOpen} dompets={dompets} onClose={() => setIsPenyesuaianOpen(false)} onSave={handleAdjustment} />
      <ModalTransfer isOpen={isTransferOpen} dompets={dompets} onClose={() => setIsTransferOpen(false)} onTransfer={handleTransfer} />
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}


