const fs = require("fs");
const path = "c:/xampp/htdocs/bukusaku/hooks/useSupabaseData.ts";

const part1 = `"use client";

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
  const mo2 = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  return d.getDate() + " " + mo2[d.getMonth()] + ", " + d.getHours().toString().padStart(2,"0") + ":" + d.getMinutes().toString().padStart(2,"0");
}

function extractErrorMessage(err: unknown): string {
  if (err === null || err === undefined) return "Gagal memuat data dari database";
  if (typeof err === "string") return err;
  if (err instanceof Error) return err.message;
  const obj = err as Record<string, unknown>;
  if (typeof obj === "object" && "message" in obj) return String(obj.message);
  return JSON.stringify(err);
}
`;
fs.writeFileSync(path, part1, "utf8");
console.log("Part 1 written");
