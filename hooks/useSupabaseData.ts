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
  deleteWallet: (id: string) => Promise<void>;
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
  const mo2 = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  return d.getDate() + " " + mo2[d.getMonth()] + ", " + d.getHours().toString().padStart(2,"0") + ":" + d.getMinutes().toString().padStart(2,"0");
}

/* Timestamp helper: invalid/empty → 0 so sorting stays stable. */
function timeValue(v?: string): number {
  if (!v) return 0;
  const t = new Date(v).getTime();
  return isNaN(t) ? 0 : t;
}

/* Sort key: waktu input riil (`created_at`), fallback tanggal transaksi (`date`). */
function newestSortKey(tx: TransactionItem): number {
  return timeValue(tx.created_at) || timeValue(tx.raw_date);
}

/** Newest first: timestamp terbesar (`created_at` || `date`) di paling atas. */
function compareNewestFirst(a: TransactionItem, b: TransactionItem): number {
  return newestSortKey(b) - newestSortKey(a);
}

function extractErrorMessage(err: unknown): string {
  if (err === null || err === undefined) return "Gagal memuat data dari database";
  if (typeof err === "string") return err;
  if (err instanceof Error) return err.message;
  const obj = err as Record<string, unknown>;
  if (typeof obj === "object" && "message" in obj) return String(obj.message);
  return JSON.stringify(err);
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
    setLoading(true);
    setError(null);
    try {
      const { data: { user: cu }, error: authError } = await supabase.auth.getUser();
      if (authError || !cu) {
        console.warn("User belum terautentikasi atau session belum siap.", authError?.message ?? "");
        setLoading(false);
        return;
      }
      setUser(cu);

      const { data: walletsData, error: walletsError } = await supabase
        .from("wallets")
        .select("*")
        .eq("user_id", cu.id);

      if (walletsError) {
        throw new Error("Gagal mengambil data dompet: " + walletsError.message);
      }

      const walletRows = walletsData || [];
      const mappedWallets = walletRows.map((w2: Record<string, unknown>) => ({
        id: (w2.id as string) || "",
        name: (w2.name as string) || "Dompet Tanpa Nama",
        balance: Number(w2.balance) || 0,
        type: mapType((w2.icon as string) || "wallet"),
        color: (w2.color as string) || "#6C5CE7",
        is_primary: Boolean(w2.is_primary ?? false),
      }));

      mappedWallets.sort((a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0));

      setDompets(mappedWallets);

      const walletNameMap = new Map<string, string>();
      for (const w of mappedWallets) {
        walletNameMap.set(w.id, w.name);
      }

      const { data: txsData, error: txsError } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", cu.id)
        .order("date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(100);

      if (txsError) {
        throw new Error("Gagal mengambil data transaksi: " + txsError.message);
      }

      const txRows = txsData || [];
      const mappedTxs = txRows.map((tx: Record<string, unknown>) => {
        const walletId = (tx.wallet_id as string) || "";
        const wName = walletNameMap.get(walletId) || "Dompet";
        let type: "income" | "expense" | "transfer" = "expense";
        if (tx.type === "pemasukan") type = "income";
        else if (tx.type === "transfer") type = "transfer";

        return {
          id: (tx.id as string) || "",
          category: (tx.category as string) || "Lain-lain",
          note: (tx.note as string) || (tx.category as string) || "Tanpa catatan",
          dompetName: wName,
          amount: Number(tx.amount) || 0,
          adminFee: Number(tx.admin_fee) || 0,
          type,
          date: fmtDate((tx.date as string) || new Date().toISOString()),
          wallet_id: walletId,
          target_wallet_id: (tx.target_wallet_id as string) || null,
          raw_date: (tx.date as string) || new Date().toISOString(),
          created_at: (tx.created_at as string) || "",
        };
      });

      // Newest first: tanggal transaksi terbaru, tie-break waktu input terakhir
      mappedTxs.sort(compareNewestFirst);
      setTransactions(mappedTxs);

      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();

      const monthlyTxs = txRows.filter(
        (tx: Record<string, unknown>) =>
          (tx.date as string) >= monthStart &&
          (tx.date as string) <= monthEnd
      );

      const calcPemasukan = monthlyTxs
        .filter((tx: Record<string, unknown>) => tx.type === "pemasukan")
        .reduce((acc: number, tx: Record<string, unknown>) => acc + (Number(tx.amount) || 0), 0);

      const calcPengeluaran = monthlyTxs.reduce((acc: number, tx: Record<string, unknown>) => {
        if (tx.type === "pengeluaran") {
          return acc + (Number(tx.amount) || 0);
        } else if (tx.type === "transfer") {
          return acc + (Number(tx.admin_fee) || 0);
        }
        return acc;
      }, 0);

      setTotalPemasukan(calcPemasukan);
      setTotalPengeluaran(calcPengeluaran);
    } catch (err: unknown) {
      const message = extractErrorMessage(err);
      console.error("Fetch error detail:", message, (err as Record<string, unknown>)?.stack ?? "");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const addDompet = useCallback(async (d: Omit<DompetItem, "id">) => {
    const { data: { user: cu }, error: authError } = await supabase.auth.getUser();
    if (authError || !cu) {
      throw new Error("Pengguna belum terautentikasi");
    }
    const { data, error } = await supabase
      .from("wallets")
      .insert({
        user_id: cu.id, name: d.name, balance: Number(d.balance) || 0,
        is_primary: d.is_primary || false, icon: d.type || "wallet", color: d.color || "#6C5CE7",
      })
      .select()
      .single();
    if (error) throw new Error("Gagal menambahkan dompet: " + error.message);
    if (data) {
      setDompets((prev) => [...prev, {
        id: (data.id as string) || "",
        name: (data.name as string) || d.name || "Dompet Tanpa Nama",
        balance: Number(data.balance) || 0,
        type: mapType((data.icon as string) || d.type || "wallet"),
        color: (data.color as string) || d.color || "#6C5CE7",
        is_primary: Boolean((data as Record<string, unknown>).is_primary ?? d.is_primary ?? false),
      }]);
    }
  }, [supabase]);

  const updateDompet = useCallback(async (id: string, data: { name?: string; color?: string; icon?: string }) => {
    const u: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (data.name !== undefined) u.name = data.name;
    if (data.color !== undefined) u.color = data.color;
    if (data.icon !== undefined) u.icon = data.icon;
    const { error } = await supabase.from("wallets").update(u).eq("id", id);
    if (error) throw new Error("Gagal memperbarui dompet: " + error.message);
    setDompets((prev) => prev.map((d) =>
      d.id === id ? { ...d, ...(data.name !== undefined && { name: data.name }), ...(data.color !== undefined && { color: data.color }) } : d
    ));
  }, [supabase]);

  const updateDompetBalance = useCallback(async (id: string, balance: number) => {
    const { error } = await supabase
      .from("wallets")
      .update({ balance, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) throw new Error("Gagal memperbarui saldo dompet: " + error.message);
    setDompets((prev) => prev.map((d) => d.id === id ? { ...d, balance } : d));
  }, [supabase]);

  const addTransaction = useCallback(async (tx: { wallet_id: string; category: string; note?: string; amount: number; type: "pemasukan" | "pengeluaran"; date?: string }) => {
    const { data: { user: cu }, error: authError } = await supabase.auth.getUser();
    if (authError || !cu) throw new Error("Pengguna belum terautentikasi");
    const ins: Record<string, unknown> = {
      user_id: cu.id, wallet_id: tx.wallet_id, type: tx.type,
      amount: tx.amount, category: tx.category, note: tx.note || tx.category,
    };
    if (tx.date) ins.date = tx.date;
    const { error } = await supabase.from("transactions").insert(ins);
    if (error) throw new Error("Gagal menambahkan transaksi: " + error.message);
    await fetchAll();
  }, [supabase, fetchAll]);

  const updateTransaction = useCallback(async (id: string, data: { type?: "pemasukan" | "pengeluaran"; amount?: number; category?: string; note?: string; wallet_id?: string; date?: string }) => {
    const u: Record<string, unknown> = {};
    if (data.type !== undefined) u.type = data.type;
    if (data.amount !== undefined) u.amount = data.amount;
    if (data.category !== undefined) u.category = data.category;
    if (data.note !== undefined) u.note = data.note;
    if (data.wallet_id !== undefined) u.wallet_id = data.wallet_id;
    if (data.date !== undefined) u.date = data.date;
    const { error } = await supabase.from("transactions").update(u).eq("id", id);
    if (error) throw new Error("Gagal memperbarui transaksi: " + error.message);
    await fetchAll();
  }, [supabase, fetchAll]);

  const deleteTransaction = useCallback(async (id: string) => {
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (error) throw new Error("Gagal menghapus transaksi: " + error.message);
    await fetchAll();
  }, [supabase, fetchAll]);

  const deleteWallet = useCallback(async (id: string) => {
    const { error } = await supabase.from("wallets").delete().eq("id", id);
    if (error) throw new Error("Gagal menghapus dompet: " + error.message);
    await fetchAll();
  }, [supabase, fetchAll]);

  const transferBetweenWallets = useCallback(async (fromId: string, toId: string, amount: number, adminFee: number, note?: string, date?: string) => {
    // ── Validasi: dompet asal & tujuan tidak boleh sama ──
    if (fromId === toId) throw new Error("Dompet asal dan tujuan tidak boleh sama");

    // ── Autentikasi ──
    const { data: { user: cu }, error: authError } = await supabase.auth.getUser();
    if (authError || !cu) throw new Error("Pengguna belum terautentikasi");

    // ── Validasi: saldo mencukupi ──
    const fromWallet = dompets.find(d => d.id === fromId);
    const toWallet = dompets.find(d => d.id === toId);
    if (!fromWallet) throw new Error("Dompet asal tidak ditemukan");
    if (!toWallet) throw new Error("Dompet tujuan tidak ditemukan");
    if (fromWallet.balance < (amount + adminFee)) {
      throw new Error(`Saldo tidak mencukupi. Saldo saat ini: Rp ${fromWallet.balance.toLocaleString("id-ID")}`);
    }

    // ── Payload transaksi (sesuai skema DB) ──
    const numAmount = Number(amount);
    const numFee = Number(adminFee) || 0;
    const txDate = date || new Date().toISOString();

    const ins: Record<string, unknown> = {
      user_id: cu.id,
      wallet_id: fromId,
      target_wallet_id: toId,
      type: "transfer",
      amount: numAmount,
      admin_fee: numFee,
      category: "Transfer Antar Dompet",
      note: note || "Transfer antar dompet",
      date: txDate,
    };

    // ── Insert transaksi (DB trigger otomatis adjust saldo jika ada) ──
    const { error } = await supabase.from("transactions").insert(ins);
    if (error) throw new Error("Gagal melakukan transfer: " + error.message);

    // ── Update saldo kedua dompet secara eksplisit (fallback jika trigger tidak ada) ──
    const sourceNewBalance = Number(fromWallet.balance) - numAmount - numFee;
    const targetNewBalance = Number(toWallet.balance) + numAmount;

    const { error: srcErr } = await supabase
      .from("wallets")
      .update({ balance: sourceNewBalance, updated_at: new Date().toISOString() })
      .eq("id", fromId);
    if (srcErr) console.error("Gagal update saldo dompet asal:", srcErr.message);

    const { error: tgtErr } = await supabase
      .from("wallets")
      .update({ balance: targetNewBalance, updated_at: new Date().toISOString() })
      .eq("id", toId);
    if (tgtErr) console.error("Gagal update saldo dompet tujuan:", tgtErr.message);

    // ── Refresh semua data agar UI sinkron ──
    await fetchAll();
  }, [supabase, fetchAll, dompets]);

  const editProfile = useCallback(async (fullName: string) => {
    const { error } = await supabase.auth.updateUser({ data: { full_name: fullName } });
    if (error) throw new Error("Gagal memperbarui profil: " + error.message);
    const { data: { user: up } } = await supabase.auth.getUser();
    if (up) setUser(up);
  }, [supabase]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null); setDompets([]); setTransactions([]);
    setTotalPemasukan(0); setTotalPengeluaran(0);
  }, [supabase]);

  return {
    user, userName, dompets, transactions,
    totalPemasukan, totalPengeluaran,
    loading, error,
    refresh: fetchAll,
    addDompet, updateDompet, updateDompetBalance,
    addTransaction, updateTransaction, deleteTransaction, deleteWallet,
    transferBetweenWallets, editProfile, signOut,
  };
}
