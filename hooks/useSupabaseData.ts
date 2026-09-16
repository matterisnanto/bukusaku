"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DompetItem, TransactionItem } from "@/lib/types/database";
import type { User } from "@supabase/supabase-js";

export interface UseSupabaseDataReturn {
  user: User | null;
  userName: string;
  dompets: DompetItem[];
  transactions: TransactionItem[];
  totalPemasukan: number;
  totalPengeluaran: number;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addDompet: (d: Omit<DompetItem, "id">) => Promise<void>;
  updateDompet: (id: string, data: { name?: string; color?: string; icon?: string }) => Promise<void>;
  updateDompetBalance: (id: string, balance: number) => Promise<void>;
  addTransaction: (tx: { wallet_id: string; category: string; note?: string; amount: number; type: "pemasukan" | "pengeluaran"; date?: string }) => Promise<void>;
  updateTransaction: (id: string, data: { type?: "pemasukan" | "pengeluaran"; amount?: number; category?: string; note?: string; wallet_id?: string; date?: string }) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  transferBetweenWallets: (fromId: string, toId: string, amount: number, adminFee: number, note?: string, date?: string) => Promise<void>;
  editProfile: (fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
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
  if (diffMin < 0) {
    const mo = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
    return d.getDate() + " " + mo[d.getMonth()] + ", " + d.getHours().toString().padStart(2,"0") + ":" + d.getMinutes().toString().padStart(2,"0");
  }
  if (diffMin < 1) return "Baru saja";
  if (diffMin < 60) return diffMin + " menit lalu";
  if (diffHr < 24) return diffHr + " jam lalu";
  const diffDay = Math.floor(diffMs / 86400000);
  if (diffDay === 0) return "Hari ini";
  if (diffDay === 1) return "Kemarin";
  if (diffDay < 7) return diffDay + " hari lalu";
  const mo = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  return d.getDate() + " " + mo[d.getMonth()] + ", " + d.getHours().toString().padStart(2,"0") + ":" + d.getMinutes().toString().padStart(2,"0");
}

export function useSupabaseData(): UseSupabaseDataReturn {
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [dompets, setDompets] = useState<DompetItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [totalPemasukan, setTotalPemasukan] = useState(0);
  const [totalPengeluaran, setTotalPengeluaran] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Pengguna";
  const fetchAll = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data: { user: cu }, error: authErr } = await supabase.auth.getUser();
      if (authErr) {
        console.error("Auth session error:", JSON.stringify(authErr, null, 2));
      }
      if (!cu) {
        setUser(null);
        setLoading(false);
        return;
      }
      setUser(cu);

      const { data: wallets, error: wErr } = await supabase.from("wallets").select("*").eq("user_id", cu.id).order("is_primary", { ascending: false });
      if (wErr) {
        if (wErr.code === "42P01") throw new Error("Tabel database belum siap. Silakan buka /setup untuk konfigurasi.");
        throw new Error(wErr.message || "Gagal mengambil data wallets");
      }

      setDompets((wallets || []).map((w2: Record<string, unknown>) => ({
        id: w2.id as string, name: w2.name as string, balance: Number(w2.balance),
        type: mapType(w2.icon as string), color: w2.color as string, is_primary: w2.is_primary as boolean,
      })));

      const { data: txs, error: tErr } = await supabase.from("transactions").select("*, wallets!source_wallet(name)").eq("user_id", cu.id).order("date", { ascending: false }).limit(100);
      if (tErr) {
        if (tErr.code === "42P01") throw new Error("Tabel database belum siap. Silakan buka /setup untuk konfigurasi.");
        throw new Error(tErr.message || "Gagal mengambil data transactions");
      }

      setTransactions((txs || []).map((tx: Record<string, unknown>) => {
        const wn = tx.wallets;
        const wName = wn && typeof wn === "object" && wn !== null && "name" in wn ? String((wn as { name: string }).name) : "Dompet";
        return { id: tx.id as string, category: tx.category as string, note: (tx.note as string) || (tx.category as string), dompetName: wName, amount: Number(tx.amount), type: (tx.type === "pemasukan" ? "income" : "expense") as "income" | "expense", date: fmtDate(tx.date as string), wallet_id: tx.wallet_id as string, raw_date: tx.date as string };
      }));

      const now = new Date(); const ms = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const me = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();
      const mtx = (txs || []).filter((tx: Record<string, unknown>) => (tx.date as string) >= ms && (tx.date as string) <= me && (tx.type === "pemasukan" || tx.type === "pengeluaran"));
      setTotalPemasukan(mtx.filter((tx: Record<string, unknown>) => tx.type === "pemasukan").reduce((a: number, tx: Record<string, unknown>) => a + Number(tx.amount), 0));
      setTotalPengeluaran(mtx.filter((tx: Record<string, unknown>) => tx.type === "pengeluaran").reduce((a: number, tx: Record<string, unknown>) => a + Number(tx.amount), 0));
    } catch (err: any) {
      console.error("Fetch error detail:", {
        message: err?.message || err,
        details: err?.details,
        hint: err?.hint,
        code: err?.code,
      });
      const errorMessage = typeof err === 'object' && err !== null && 'message' in err 
        ? String(err.message) 
        : err instanceof Error 
          ? err.message 
          : "Gagal memuat data dari database";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const addDompet = useCallback(async (d: Omit<DompetItem, "id">) => {
    const { data: { user: cu }, error: authErr } = await supabase.auth.getUser();
    if (authErr) { console.error("Error get user for addDompet:", JSON.stringify(authErr, null, 2)); throw new Error(authErr.message || "Gagal mendapatkan data pengguna"); }
    if (!cu) throw new Error("Pengguna belum terautentikasi");
    const { data, error } = await supabase.from("wallets").insert({
      user_id: cu.id,
      name: d.name,
      balance: Number(d.balance) || 0,
      is_primary: d.is_primary || false,
      icon: d.type || "wallet",
      color: d.color || "#6C5CE7",
    }).select().single();
    if (error) {
      console.error("Error insert wallet:", JSON.stringify(error, null, 2));
      throw new Error(error.message || "Gagal menambahkan dompet");
    }
    if (data) setDompets((pp) => [...pp, { id: data.id, name: data.name, balance: Number(data.balance), type: mapType(data.icon), color: data.color, is_primary: data.is_primary }]);
  }, [supabase]);

  const updateDompet = useCallback(async (id: string, data: { name?: string; color?: string; icon?: string }) => {
    const u: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (data.name !== undefined) u.name = data.name; if (data.color !== undefined) u.color = data.color; if (data.icon !== undefined) u.icon = data.icon;
    const { error } = await supabase.from("wallets").update(u).eq("id", id);
    if (error) throw new Error(error.message || "Gagal memperbarui dompet");
    setDompets((pp) => pp.map((d) => d.id === id ? { ...d, ...(data.name && { name: data.name }), ...(data.color && { color: data.color }) } : d));
  }, [supabase]);
  const updateDompetBalance = useCallback(async (id: string, balance: number) => {
    const { error } = await supabase.from("wallets").update({ balance, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) throw new Error(error.message || "Gagal memperbarui saldo dompet");
    setDompets((pp) => pp.map((d) => d.id === id ? { ...d, balance } : d));
  }, [supabase]);

  const addTransaction = useCallback(async (tx: { wallet_id: string; category: string; note?: string; amount: number; type: "pemasukan" | "pengeluaran"; date?: string }) => {
    const { data: { user: cu } } = await supabase.auth.getUser(); if (!cu) return;
    const ins: Record<string, unknown> = { user_id: cu.id, wallet_id: tx.wallet_id, type: tx.type, amount: tx.amount, category: tx.category, note: tx.note || tx.category };
    if (tx.date) ins.date = tx.date;
    const { error } = await supabase.from("transactions").insert(ins); if (error) throw error; await fetchAll();
  }, [supabase, fetchAll]);

  const updateTransaction = useCallback(async (id: string, data: { type?: "pemasukan" | "pengeluaran"; amount?: number; category?: string; note?: string; wallet_id?: string; date?: string }) => {
    const u: Record<string, unknown> = {};
    if (data.type !== undefined) u.type = data.type; if (data.amount !== undefined) u.amount = data.amount;
    if (data.category !== undefined) u.category = data.category; if (data.note !== undefined) u.note = data.note;
    if (data.wallet_id !== undefined) u.wallet_id = data.wallet_id; if (data.date !== undefined) u.date = data.date;
    const { error } = await supabase.from("transactions").update(u).eq("id", id); if (error) throw error; await fetchAll();
  }, [supabase, fetchAll]);

  const deleteTransaction = useCallback(async (id: string) => {
    const { error } = await supabase.from("transactions").delete().eq("id", id); if (error) throw error; await fetchAll();
  }, [supabase, fetchAll]);

  const transferBetweenWallets = useCallback(async (fromId: string, toId: string, amount: number, adminFee: number, note?: string, date?: string) => {
    const { data: { user: cu } } = await supabase.auth.getUser(); if (!cu) return;
    const ins: Record<string, unknown> = { user_id: cu.id, wallet_id: fromId, target_wallet_id: toId, type: "transfer", amount, admin_fee: adminFee, category: "transfer", note: note || "Transfer antar dompet" };
    if (date) ins.date = date;
    const { error } = await supabase.from("transactions").insert(ins); if (error) throw error; await fetchAll();
  }, [supabase, fetchAll]);

  const editProfile = useCallback(async (fullName: string) => {
    const { error } = await supabase.auth.updateUser({ data: { full_name: fullName } });
    if (error) throw new Error(error.message || "Gagal memperbarui profil");
    const { data: { user: up } } = await supabase.auth.getUser(); if (up) setUser(up);
  }, [supabase]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut(); setUser(null); setDompets([]); setTransactions([]); setTotalPemasukan(0); setTotalPengeluaran(0);
  }, [supabase]);

  return { user, userName, dompets, transactions, totalPemasukan, totalPengeluaran, loading, error, refresh: fetchAll, addDompet, updateDompet, updateDompetBalance, addTransaction, updateTransaction, deleteTransaction, transferBetweenWallets, editProfile, signOut };
}
