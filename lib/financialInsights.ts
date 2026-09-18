import { TransactionItem } from "@/lib/types/database";
import { endOfDay, inRange, startOfDay, startOfWeek, txDate } from "@/lib/reportPeriod";

export type InsightLevel = "warning" | "success" | "info";

export interface InsightCard {
  id: string;
  title: string;
  desc: string;
  level: InsightLevel;
}

export interface FinancialMetrics {
  weeklyIncome: number;
  weeklyExpense: number;
  todayExpense: number;
  dailyAvg30: number;
  daysWithoutIncome: number;
  topCategory: string | null;
  topCategoryAmount: number;
  topCategoryShare: number;
  monthIncome: number;
  monthExpense: number;
}

export interface FinancialInsights {
  metrics: FinancialMetrics;
  cards: InsightCard[];
  score: number;
  scoreLabel: string;
  scoreDesc: string;
}

const DAY_MS = 86400000;

function isExpense(tx: TransactionItem): boolean {
  return tx.type === "expense";
}

function isIncome(tx: TransactionItem): boolean {
  return tx.type === "income";
}

function sumAmount(list: TransactionItem[]): number {
  return list.reduce((acc, tx) => {
    const amt = Number(tx.amount) || 0;
    if (isExpense(tx)) return acc + amt;
    if (tx.type === "transfer") return acc + Number(tx.adminFee || 0);
    return acc;
  }, 0);
}

function rupiah(value: number): string {
  return "Rp " + Math.round(value).toLocaleString("id-ID");
}

/** Hitung seluruh metrik keuangan riil dari daftar transaksi. */
export function computeFinancialMetrics(data: TransactionItem[]): FinancialMetrics {
  const today = startOfDay(new Date());
  const weekStart = startOfWeek(today);
  const weekEnd = endOfDay(new Date(weekStart.getTime() + 6 * DAY_MS));
  const range30Start = startOfDay(new Date(today.getTime() - 29 * DAY_MS));
  const range30End = endOfDay(today);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = endOfDay(new Date(today.getFullYear(), today.getMonth() + 1, 0));

  const todayTxs = data.filter((tx) => inRange(txDate(tx), today, endOfDay(today)));
  const weekTxs = data.filter((tx) => inRange(txDate(tx), weekStart, weekEnd));
  const monthTxs = data.filter((tx) => inRange(txDate(tx), monthStart, monthEnd));
  const txs30 = data.filter((tx) => inRange(txDate(tx), range30Start, range30End));

  const weeklyIncome = weekTxs.filter(isIncome).reduce((a, tx) => a + (Number(tx.amount) || 0), 0);
  const weeklyExpense = sumAmount(weekTxs);
  const todayExpense = sumAmount(todayTxs);

  const totalExpense30 = sumAmount(txs30);
  const dailyAvg30 = totalExpense30 / 30;

  const monthIncome = monthTxs.filter(isIncome).reduce((a, tx) => a + (Number(tx.amount) || 0), 0);
  const monthExpense = sumAmount(monthTxs);

  // Hari berturut-turut (mundur dari hari ini) tanpa transaksi pemasukan
  let daysWithoutIncome = 0;
  for (let i = 0; i < 365; i++) {
    const day = startOfDay(new Date(today.getTime() - i * DAY_MS));
    const hasIncome = data.some(
      (tx) => isIncome(tx) && inRange(txDate(tx), day, endOfDay(day))
    );
    if (hasIncome) break;
    daysWithoutIncome++;
  }

  // Kategori pengeluaran terbesar (30 hari terakhir)
  const byCategory = new Map<string, number>();
  txs30.filter(isExpense).forEach((tx) => {
    const key = tx.category || "Lain-lain";
    byCategory.set(key, (byCategory.get(key) || 0) + (Number(tx.amount) || 0));
  });

  let topCategory: string | null = null;
  let topCategoryAmount = 0;
  byCategory.forEach((amount, key) => {
    if (amount > topCategoryAmount) {
      topCategoryAmount = amount;
      topCategory = key;
    }
  });

  return {
    weeklyIncome,
    weeklyExpense,
    todayExpense,
    dailyAvg30,
    daysWithoutIncome,
    topCategory,
    topCategoryAmount,
    topCategoryShare: totalExpense30 > 0 ? (topCategoryAmount / totalExpense30) * 100 : 0,
    monthIncome,
    monthExpense,
  };
}


/** Skor kesehatan: rasio sisa arus kas bulanan (0–100). */
function computeScore(metrics: FinancialMetrics): { score: number; label: string; desc: string } {
  const { monthIncome, monthExpense } = metrics;

  let score: number;
  if (monthIncome > 0) {
    const ratio = (monthIncome - monthExpense) / monthIncome;
    score = Math.round(ratio * 100);
  } else {
    score = monthExpense > 0 ? 20 : 50;
  }
  score = Math.max(0, Math.min(100, score));

  let label = "Perlu Perhatian";
  if (score >= 80) label = "Sangat Sehat";
  else if (score >= 60) label = "Sehat";
  else if (score >= 40) label = "Cukup";

  const desc =
    monthIncome > 0
      ? monthExpense <= monthIncome
        ? `Pemasukan bulan ini ${rupiah(monthIncome)} masih menutupi pengeluaran ${rupiah(
            monthExpense
          )} dengan sisa ${rupiah(monthIncome - monthExpense)}.`
        : `Pengeluaran bulan ini ${rupiah(monthExpense)} melebihi pemasukan ${rupiah(
            monthIncome
          )}.`
      : "Belum ada pemasukan bulan ini. Mulai catat pemasukan untuk melihat skor akurat.";

  return { score, label, desc };
}

/** Bangun kartu insight dinamis + skor berdasarkan kondisi transaksi riil. */
export function generateInsights(data: TransactionItem[]): FinancialInsights {
  const metrics = computeFinancialMetrics(data);
  const cards: InsightCard[] = [];

  const {
    weeklyIncome,
    weeklyExpense,
    todayExpense,
    dailyAvg30,
    daysWithoutIncome,
    topCategory,
    topCategoryAmount,
    topCategoryShare,
  } = metrics;

  // 1. Peringatan defisit mingguan
  if (weeklyExpense > weeklyIncome && weeklyExpense > 0) {
    cards.push({
      id: "deficit",
      title: "Defisit Arus Kas Mingguan",
      desc: `Uang keluar lebih banyak ${rupiah(weeklyExpense - weeklyIncome)} dari yang masuk minggu ini (masuk ${rupiah(
        weeklyIncome
      )}, keluar ${rupiah(weeklyExpense)}).`,
      level: "warning",
    });
  }

  // 2. Peringatan lonjakan pengeluaran hari ini
  if (dailyAvg30 > 0 && todayExpense > 2 * dailyAvg30) {
    cards.push({
      id: "spike",
      title: "Lonjakan Pengeluaran Hari Ini",
      desc: `Pengeluaran hari ini ${rupiah(todayExpense)} membengkak, lebih dari 2x rata-rata harian ${rupiah(
        dailyAvg30
      )}.`,
      level: "warning",
    });
  }

  // 3. Deteksi tanpa pemasukan
  if (daysWithoutIncome > 2) {
    cards.push({
      id: "no-income",
      title: "Belum Ada Pemasukan",
      desc: `Sudah ${daysWithoutIncome} hari berturut-turut tidak ada transaksi pemasukan yang dicatat. Jangan lupa catat penghasilan Anda.`,
      level: "info",
    });
  }

  // 4. Apresiasi hemat / kondisi sehat
  if (weeklyIncome > 0 && weeklyExpense <= weeklyIncome) {
    const saved = weeklyIncome - weeklyExpense;
    cards.push({
      id: "healthy",
      title: "Arus Kas Mingguan Sehat",
      desc: `Pengeluaran minggu ini ${rupiah(weeklyExpense)} masih di bawah pemasukan ${rupiah(
        weeklyIncome
      )}. Anda berhasil menyisihkan ${rupiah(saved)} minggu ini.`,
      level: "success",
    });
  }

  // 5. Kategori pengeluaran terbesar
  if (topCategory && topCategoryAmount > 0) {
    cards.push({
      id: "top-category",
      title: `Pengeluaran Terbesar: ${topCategory}`,
      desc: `Kategori "${topCategory}" menyerap ${rupiah(
        topCategoryAmount
      )} (${topCategoryShare.toFixed(1)}% dari total pengeluaran 30 hari terakhir).`,
      level: "info",
    });
  }

  // Fallback bila belum ada data sama sekali
  if (cards.length === 0) {
    cards.push({
      id: "empty",
      title: "Belum Ada Data Transaksi",
      desc: "Catat transaksi pertama Anda agar analisis keuangan AI dapat menampilkan insight secara otomatis.",
      level: "info",
    });
  }

  const { score, label, desc: scoreDesc } = computeScore(metrics);

  return { metrics, cards, score, scoreLabel: label, scoreDesc };
}