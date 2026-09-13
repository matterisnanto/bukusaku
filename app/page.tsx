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
import { ModalVoiceInput } from "@/components/modals/ModalVoiceInput";
import { ReportView } from "@/components/reports/ReportView";
import { AnalysisView } from "@/components/analysis/AnalysisView";
import { RealityCheckView } from "@/components/reality/RealityCheckView";


import { ModalScanNota } from "@/components/modals/ModalScanNota";
import { ModalInputManual } from "@/components/modals/ModalInputManual";
import { ParsedTransaction } from "@/lib/aiParser";
import { ModalEditTransaksi } from "@/components/modals/ModalEditTransaksi";


export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("beranda");
  const [dompets, setDompets] = useState<DompetItem[]>([
    { id: "1", name: "BCA Utama", balance: 8500000, type: "bank", color: "#3B82F6" },
    { id: "2", name: "Kas Tunai", balance: 1200000, type: "cash", color: "#10B981" },
    { id: "3", name: "GoPay / OVO", balance: 2800000, type: "ewallet", color: "#6C5CE7" },
  ]);

  const [transactions, setTransactions] = useState<TransactionItem[]>([
    { id: "tx-1", category: "makanan", note: "Makan Siang Resto", dompetName: "GoPay / OVO", amount: 45000, type: "expense", date: "Hari ini, 12:30" },
    { id: "tx-2", category: "gaji", note: "Project Freelance Web", dompetName: "BCA Utama", amount: 3500000, type: "income", date: "Kemarin, 16:00" },
    { id: "tx-3", category: "transport", note: "Bensin & Parkir", dompetName: "Kas Tunai", amount: 35000, type: "expense", date: "11 Sep, 09:15" },
  ]);

  const [isTambahDompetOpen, setIsTambahDompetOpen] = useState(false);
  const [isPenyesuaianOpen, setIsPenyesuaianOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [selectedTxForEdit, setSelectedTxForEdit] = useState<TransactionItem | null>(null);

  const totalSaldo = dompets.reduce((acc, curr) => acc + curr.balance, 0);

  const handleSaveEdit = (updated: TransactionItem, original: TransactionItem) => {
    setDompets((prev) =>
      prev.map((d) => {
        let bal = d.balance;
        if (d.name === original.dompetName) {
          bal += original.type === "expense" ? original.amount : -original.amount;
        }
        if (d.name === updated.dompetName) {
          bal += updated.type === "income" ? updated.amount : -updated.amount;
        }
        return { ...d, balance: bal };
      })
    );
    setTransactions((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleDeleteTx = (deleted: TransactionItem) => {
    setDompets((prev) =>
      prev.map((d) => {
        if (d.name === deleted.dompetName) {
          const bal = d.balance + (deleted.type === "expense" ? deleted.amount : -deleted.amount);
          return { ...d, balance: bal };
        }
        return d;
      })
    );
    setTransactions((prev) => prev.filter((t) => t.id !== deleted.id));
  };


  const handleVoiceSave = (tx: ParsedTransaction) => {
    const newTx: TransactionItem = {
      id: Date.now().toString(),
      category: tx.category,
      note: tx.note,
      dompetName: tx.walletName || "Kas Tunai",
      amount: tx.amount,
      type: tx.type,
      date: "Baru saja",
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  const handleTabChange = (tab: TabType) => {
    if (tab === "suara") {
      setIsVoiceOpen(true);
    } else {
      setActiveTab(tab);
    }
  };

  return (
    <div className="flex flex-col flex-1 w-full min-h-screen text-white">
      {activeTab === "beranda" && (
        <div className="flex-1 px-4 py-5 space-y-6">
          <HeaderSaldo totalSaldo={totalSaldo} pemasukan={5200000} pengeluaran={2450000} />
          <DompetSlider dompetList={dompets} onAddDompet={() => setIsTambahDompetOpen(true)} />
          <QuickActions
            onTransferClick={() => setIsTransferOpen(true)}
            onScanClick={() => setIsScanOpen(true)}
            onExportPdfClick={() => setIsPenyesuaianOpen(true)}
            onTelegramClick={() => setIsManualOpen(true)}
          />
          <RecentTransactions
            transactions={transactions}
            onTransactionClick={(tx) => setSelectedTxForEdit(tx)}
          />

        </div>
      )}
      {activeTab === "laporan" && <ReportView />}
      {activeTab === "analisis" && <AnalysisView />}
      {activeTab === "realita" && <RealityCheckView />}



      <ModalTambahDompet
        isOpen={isTambahDompetOpen}
        onClose={() => setIsTambahDompetOpen(false)}
        onSave={(data) => {
          setDompets((prev) => [...prev, { id: Date.now().toString(), name: data.name, balance: data.balance, type: "bank", color: data.color }]);
        }}
      />
      <ModalPenyesuaianSaldo
        isOpen={isPenyesuaianOpen}
        dompets={dompets}
        onClose={() => setIsPenyesuaianOpen(false)}
        onSave={(data) => {
          setDompets((prev) => prev.map((d) => (d.id === data.dompetId ? { ...d, balance: data.actualBalance } : d)));
        }}
      />
      <ModalTransfer
        isOpen={isTransferOpen}
        dompets={dompets}
        onClose={() => setIsTransferOpen(false)}
        onTransfer={(data) => {
          setDompets((prev) =>
            prev.map((d) => {
              if (d.id === data.fromWalletId) return { ...d, balance: d.balance - data.amount - data.adminFee };
              if (d.id === data.toWalletId) return { ...d, balance: d.balance + data.amount };
              return d;
            })
          );
        }}
      />
      <ModalVoiceInput isOpen={isVoiceOpen} onClose={() => setIsVoiceOpen(false)} onSaveTransaction={handleVoiceSave} />
      <ModalScanNota isOpen={isScanOpen} onClose={() => setIsScanOpen(false)} onSaveTransaction={handleVoiceSave} />
      <ModalInputManual
        isOpen={isManualOpen}
        dompets={dompets}
        onClose={() => setIsManualOpen(false)}
        onSave={(tx) => {
          const dompet = dompets.find((d) => d.id === tx.dompetId);
          setTransactions((prev) => [
            {
              id: Date.now().toString(),
              category: tx.category,
              note: tx.note || tx.category,
              dompetName: dompet ? dompet.name : "Dompet",
              amount: tx.amount,
              type: tx.type,
              date: "Baru saja",
            },
            ...prev,
          ]);
        }}
      />
      <ModalEditTransaksi
        isOpen={!!selectedTxForEdit}
        transaction={selectedTxForEdit}
        dompets={dompets}
        onClose={() => setSelectedTxForEdit(null)}
        onSave={handleSaveEdit}
        onDelete={handleDeleteTx}
      />


      <BottomNav activeTab={activeTab} setActiveTab={handleTabChange} />
    </div>
  );
}



