"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { ReportView } from "@/components/reports/ReportView";
import { TransactionItem, DompetItem, mapDbTransactionToApp, mapDbWalletToApp } from "@/lib/types/database";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function LaporanPage() {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [dompets, setDompets] = useState<DompetItem[]>([]);
  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [txs, wallets] = await Promise.all([
        supabase.from("transactions").select("*").eq("user_id", user.id).order("date", { ascending: false }),
        supabase.from("wallets").select("*").eq("user_id", user.id)
      ]);

      if (txs.data) setTransactions(txs.data.map(mapDbTransactionToApp));
      if (wallets.data) setDompets(wallets.data.map(mapDbWalletToApp));
      setLoading(false);
    }
    fetchData();
  }, [supabase]);

  if (loading) return <div className="text-white text-center py-20">Loading...</div>;

  return (
    <div className="w-full min-h-screen max-w-md mx-auto bg-[#0B0E14] text-white flex flex-col pt-4 pb-10">
      <div className="flex items-center gap-3 px-4 mb-4">
        <Link href="/" className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#131823] border border-gray-800"><ArrowLeft className="w-4 h-4" /></Link>
        <h1 className="text-base font-semibold">Laporan Keuangan</h1>
      </div>
      <ReportView transactions={transactions} wallets={dompets} />
    </div>
  );
}