"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DbSavingsGoal, SavingsGoal } from "@/lib/types/database";

export interface UseSavingsGoalsReturn {
  goals: SavingsGoal[];
  totalCurrent: number;
  totalTarget: number;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addGoal: (g: { name: string; targetAmount: number; currentAmount?: number; targetDate?: string; icon?: string; color?: string }) => Promise<void>;
  updateGoal: (id: string, data: { name?: string; targetAmount?: number; currentAmount?: number; targetDate?: string; icon?: string; color?: string }) => Promise<void>;
  depositToGoal: (id: string, amount: number, walletId: string) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
}

export function useSavingsGoals(): UseSavingsGoalsReturn {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchGoals = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user: cu }, error: authErr } = await supabase.auth.getUser();
      if (authErr || !cu) { setGoals([]); return; }

      const { data, error: dbErr } = await supabase
        .from("savings_goals")
        .select("*")
        .eq("user_id", cu.id)
        .order("created_at", { ascending: false });

      if (dbErr) throw dbErr;
      setGoals((data || []).map((g: DbSavingsGoal) => ({
        id: g.id,
        name: g.title,
        targetAmount: Number(g.target_amount),
        currentAmount: Number(g.current_amount),
        targetDate: g.target_date,
        icon: g.icon,
        color: g.color,
        createdAt: g.created_at,
      })));
      setError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal memuat target tabungan";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => { fetchGoals(); }, [fetchGoals]);

  const addGoal = useCallback(async (g: { name: string; targetAmount: number; currentAmount?: number; targetDate?: string; icon?: string; color?: string }) => {
    const { data: { user: cu }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !cu) throw new Error("Belum terautentikasi");

    const { error } = await supabase.from("savings_goals").insert({
      user_id: cu.id,
      title: g.name,
      target_amount: g.targetAmount,
      current_amount: g.currentAmount || 0,
      target_date: g.targetDate || null,
      icon: g.icon || "PiggyBank",
      color: g.color || "#6C5CE7",
    });
    if (error) throw new Error("Gagal menambahkan target: " + error.message);
    await fetchGoals();
  }, [supabase, fetchGoals]);

  const updateGoal = useCallback(async (id: string, data: { name?: string; targetAmount?: number; currentAmount?: number; targetDate?: string; icon?: string; color?: string }) => {
    const updates: Record<string, unknown> = {};
    if (data.name !== undefined) updates.title = data.name;
    if (data.targetAmount !== undefined) updates.target_amount = data.targetAmount;
    if (data.currentAmount !== undefined) updates.current_amount = data.currentAmount;
    if (data.targetDate !== undefined) updates.target_date = data.targetDate;
    if (data.icon !== undefined) updates.icon = data.icon;
    if (data.color !== undefined) updates.color = data.color;

    const { error } = await supabase.from("savings_goals").update(updates).eq("id", id);
    if (error) throw new Error("Gagal memperbarui target: " + error.message);
    await fetchGoals();
  }, [supabase, fetchGoals]);

  const depositToGoal = useCallback(async (id: string, amount: number, walletId: string) => {
    if (amount <= 0) throw new Error("Jumlah setoran harus lebih dari 0");

    // Fetch fresh goal to avoid stale closure
    const { data: goalRow, error: goalFetchErr } = await supabase
      .from("savings_goals")
      .select("current_amount, title")
      .eq("id", id)
      .single();
    if (goalFetchErr || !goalRow) throw new Error("Target tidak ditemukan");

    // Update current_amount pada savings goal
    const newCurrent = Number(goalRow.current_amount) + amount;
    const { error: goalErr } = await supabase
      .from("savings_goals")
      .update({ current_amount: newCurrent })
      .eq("id", id);
    if (goalErr) throw new Error("Gagal update target: " + goalErr.message);

    // Kurangi saldo dompet
    const { data: wallet, error: wErr } = await supabase
      .from("wallets")
      .select("balance")
      .eq("id", walletId)
      .single();
    if (wErr || !wallet) throw new Error("Dompet tidak ditemukan");

    const newBalance = Number(wallet.balance) - amount;
    const { error: balErr } = await supabase
      .from("wallets")
      .update({ balance: newBalance, updated_at: new Date().toISOString() })
      .eq("id", walletId);
    if (balErr) throw new Error("Gagal mengurangi saldo: " + balErr.message);

    // Catat sebagai transaksi pengeluaran
    const { data: { user: cu } } = await supabase.auth.getUser();
    await supabase.from("transactions").insert({
      user_id: cu?.id,
      wallet_id: walletId,
      type: "pengeluaran",
      amount,
      category: "Tabungan",
      note: `Setor ke target: ${goalRow.title}`,
      date: new Date().toISOString(),
    });

    await fetchGoals();
  }, [supabase, fetchGoals]);

  const deleteGoal = useCallback(async (id: string) => {
    const { error } = await supabase.from("savings_goals").delete().eq("id", id);
    if (error) throw new Error("Gagal menghapus target: " + error.message);
    await fetchGoals();
  }, [supabase, fetchGoals]);

  const totalCurrent = goals.reduce((acc, g) => acc + g.currentAmount, 0);
  const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);

  return {
    goals, totalCurrent, totalTarget,
    loading, error,
    refresh: fetchGoals,
    addGoal, updateGoal, depositToGoal, deleteGoal,
  };
}
