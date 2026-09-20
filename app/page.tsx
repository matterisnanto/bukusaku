"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BottomNav, TabType } from "@/components/layout/BottomNav";
import { HeaderSaldo } from "@/components/dashboard/HeaderSaldo";
import { DompetSlider } from "@/components/dashboard/DompetSlider";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { ModalTambahDompet } from "@/components/modals/ModalTambahDompet";
import { ModalPenyesuaianSaldo } from "@/components/modals/ModalPenyesuaianSaldo";
import { ModalVoiceInput } from "@/components/modals/ModalVoiceInput";
import { ReportView } from "@/components/reports/ReportView";
import { AnalysisView } from "@/components/analysis/AnalysisView";
import { RealityCheckView } from "@/components/reality/RealityCheckView";
import { ModalScanNota } from "@/components/modals/ModalScanNota";
import { ModalInputManual } from "@/components/modals/ModalInputManual";
import { ParsedTransaction } from "@/lib/aiParser";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { useSavingsGoals } from "@/hooks/useSavingsGoals";
import { SavingsGoalWidget } from "@/components/dashboard/SavingsGoalWidget";


export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("beranda");
  const { user, userName, dompets, transactions, totalPemasukan, totalPengeluaran, loading, addDompet, updateDompetBalance, addTransaction } = useSupabaseData();
  const { goals: savingsGoals, totalCurrent: savingsTotalCurrent } = useSavingsGoals();

  const [isTambahDompetOpen, setIsTambahDompetOpen] = useState(false);
  const [isPenyesuaianOpen, setIsPenyesuaianOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const router = useRouter();

  const totalSaldo = dompets.reduce((acc, curr) => acc + curr.balance, 0);

  // Beranda: hanya tampilkan 5 transaksi terbaru (hasil sudah urut newest-first)
  const recentTransactions = transactions.slice(0, 5);

  const handleVoiceSave = async (tx: ParsedTransaction) => {
    try {
      const walletId = dompets[0]?.id;
      if (!walletId) return;
      await addTransaction({
        wallet_id: walletId,
        category: tx.category,
        note: tx.note,
        amount: tx.amount,
        type: tx.type === "income" ? "pemasukan" : "pengeluaran",
        date: new Date().toISOString(),
      });
    } catch { /* silent */ }
  };

  const handleTabChange = (tab: TabType) => {
    if (tab === "suara") {
      setIsVoiceOpen(true);
    } else {
      setActiveTab(tab);
    }
  };

  return (
    <div className="w-full min-h-screen max-w-md mx-auto bg-slate-100 dark:bg-[#0B0E14] text-slate-900 dark:text-white flex flex-col relative px-4 pt-4 pb-28">
      {activeTab === "beranda" && (
        <div className="flex-1 space-y-6">
          <HeaderSaldo totalSaldo={totalSaldo} pemasukan={totalPemasukan} pengeluaran={totalPengeluaran} userName={userName} />
          <DompetSlider dompetList={dompets} onAddDompet={() => setIsTambahDompetOpen(true)} />
          <SavingsGoalWidget totalCurrent={savingsTotalCurrent} goalCount={savingsGoals.length} />
          <QuickActions
            onScanClick={() => setIsScanOpen(true)}
            onManualClick={() => setIsManualOpen(true)}
            onTelegramClick={() => alert("Fitur Telegram akan segera hadir!")}
          />
          <RecentTransactions
            transactions={recentTransactions}
            onTransactionClick={(tx) => router.push(`/edit-transaksi/${tx.id}`)}
          />
        </div>
      )}
      {activeTab === "laporan" && <ReportView transactions={transactions} wallets={dompets} />}
      {activeTab === "analisis" && <AnalysisView transactions={transactions} />}
      {activeTab === "realita" && <RealityCheckView />}



      <ModalTambahDompet
        isOpen={isTambahDompetOpen}
        onClose={() => setIsTambahDompetOpen(false)}
        onSave={async (data) => {
          try {
            await addDompet({ name: data.name, balance: data.balance, type: data.icon as any, color: data.color });
            setIsTambahDompetOpen(false);
          } catch (err) {
            console.error("Error menambahkan dompet dari beranda:", JSON.stringify(err, null, 2));
            const msg = err instanceof Error ? err.message : "Gagal menambahkan dompet. Silakan coba lagi.";
            alert(msg);
          }
        }}
      />
      <ModalPenyesuaianSaldo
        isOpen={isPenyesuaianOpen}
        dompets={dompets}
        onClose={() => setIsPenyesuaianOpen(false)}
        onSave={async (data) => {
          await updateDompetBalance(data.dompetId, data.actualBalance);
          setIsPenyesuaianOpen(false);
        }}
      />

      <ModalVoiceInput isOpen={isVoiceOpen} onClose={() => setIsVoiceOpen(false)} onSaveTransaction={handleVoiceSave} />
      <ModalScanNota isOpen={isScanOpen} onClose={() => setIsScanOpen(false)} onSaveTransaction={handleVoiceSave} />
      <ModalInputManual
        isOpen={isManualOpen}
        dompets={dompets}
        onClose={() => setIsManualOpen(false)}
        onSave={async (tx: any) => {
          await addTransaction({
            wallet_id: tx.dompetId,
            category: tx.category,
            note: tx.note || tx.category,
            amount: tx.amount,
            type: tx.type === "income" ? "pemasukan" : "pengeluaran",
            date: tx.date || new Date().toISOString(),
          });
          setIsManualOpen(false);
        }}
      />
      <BottomNav activeTab={activeTab} setActiveTab={handleTabChange} />
    </div>
  );
}



