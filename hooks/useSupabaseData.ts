"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DompetItem, TransactionItem } from "@/lib/types/database";

export interface UseSupabaseDataReturn {
  dompets: DompetItem[];
  transactions: TransactionItem[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addDompet: (d: Omit<DompetItem, "id">) => Promise<void>;
  updateDompetBalance: (id: string, balance: number) => Promise<void>;
  addTransaction: (tx: { wallet_id: string; category: string; note?: string; amount: number; type: "pemasukan" | "pengeluaran" }) => Promise<void>;
}

function mapType(icon: string): DompetItem["type"] {
  if (icon === "bank" || icon === "debit") return "bank";
  if (icon === "ewallet" || icon === "e_wallet") return "ewallet";
  return "cash";
}

function fmtDate(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  if (diffMin < 1) return "Baru saja";
  if (diffMin < 60) return `${diffMin} menit lalu`;
  if (diffHr < 24) return `${diffHr} jam lalu`;
  const diffDay = Math.floor(diffMs / 86400000);
  if (diffDay === 1) return "Kemarin";
  if (diffDay < 7) return `${diffDay} hari lalu`;
  const mo = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  return `${d.getDate()} ${mo[d.getMonth()]}, ${d.getHours().toString().padStart(2,"0")}:${d.getMinutes().toString().padStart(2,"0")}`;
}

export function useSupabaseData(): UseSupabaseDataReturn {
  const supabase = createClient();
  const [dompets, setDompets] = useState<DompetItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      // Fetch wallets
      const { data: wallets } = await supabase
        .from("wallets")
        .select("*")
        .eq("user_id", user.id)
        .order("is_primary", { ascending: false });

      const appDompets: DompetItem[] = (wallets || []).map((w) => ({
        id: w.id,
        name: w.name,
        balance: Number(w.balance),
        type: mapType(w.icon),
        color: w.color,
        is_primary: w.is_primary,
      }));
      setDompets(appDompets);

      // Fetch transactions with wallet join
      const { data: txs } = await supabase
        .from("transactions")
        .select("*, wallets!source_wallet(name)")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(50);

      const appTxs: TransactionItem[] = (txs || []).map((tx) => {
        const walletName = (tx as Record<string, unknown>).wallets;
        const wName = walletName && typeof walletName === "object" && walletName !== null && "name" in walletName
          ? String((walletName as { name: string }).name)
          : "Dompet";
        return {
          id: tx.id,
          category: tx.category,
          note: tx.note || tx.category,
          dompetName: wName,
          amount: Number(tx.amount),
          type: tx.type === "pemasukan" ? "income" as const : "expense" as const,
          date: fmtDate(tx.date),
        };
      });
      setTransactions(appTxs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const addDompet = useCallback(async (d: Omit<DompetItem, "id">) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase
      .from("wallets")
      .insert({ user_id: user.id, name: d.name, balance: d.balance, icon: d.type, color: d.color })
      .select()
      .single();
    if (error) throw error;
    if (data) {
      setDompets((prev) => [...prev, { id: data.id, name: data.name, balance: Number(data.balance), type: mapType(data.icon), color: data.color }]);
    }
  }, [supabase]);

  const updateDompetBalance = useCallback(async (id: string, balance: number) => {
    await supabase.from("wallets").update({ balance }).eq("id", id);
    setDompets((prev) => prev.map((d) => d.id === id ? { ...d, balance } : d));
  }, [supabase]);

  const addTransaction = useCallback(async (tx: { wallet_id: string; category: string; note?: string; amount: number; type: "pemasukan" | "pengeluaran" }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("transactions").insert({
      user_id: user.id,
      wallet_id: tx.wallet_id,
      type: tx.type,
      amount: tx.amount,
      category: tx.category,
      note: tx.note || tx.category,
    });
    if (error) throw error;
    // Refresh data to get updated balances from trigger
    await fetchAll();
  }, [supabase, fetchAll]);

  return { dompets, transactions, loading, error, refresh: fetchAll, addDompet, updateDompetBalance, addTransaction };
}
