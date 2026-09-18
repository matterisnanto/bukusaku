import { TransactionItem } from "@/lib/types/database";

export type ReportPeriod = "Harian" | "Mingguan" | "Bulanan";

export const MONTH_SHORT = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
export const DAY_SHORT = ["Min","Sen","Sel","Rab","Kam","Jum","Sab"];

export interface PeriodBucket {
  key: string;
  label: string;
  start: Date;
  end: Date;
}

/** Resolve an effective Date for a transaction (raw ISO preferred). */
export function txDate(tx: TransactionItem): Date {
  const raw = tx.raw_date || tx.date;
  const d = new Date(raw);
  return isNaN(d.getTime()) ? new Date(0) : d;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function endOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

export function startOfWeek(d: Date): Date {
  const s = startOfDay(d);
  const dow = (s.getDay() + 6) % 7; // Monday = 0
  s.setDate(s.getDate() - dow);
  return s;
}

export function inRange(d: Date, start: Date, end: Date): boolean {
  const t = d.getTime();
  return t >= start.getTime() && t <= end.getTime();
}

/** Active range for the summary cards / breakdown / detail list. */
export function getSummaryRange(period: ReportPeriod): { start: Date; end: Date } {
  const today = startOfDay(new Date());
  if (period === "Harian") {
    return { start: today, end: endOfDay(today) };
  }
  if (period === "Mingguan") {
    const start = startOfWeek(today);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { start, end: endOfDay(end) };
  }
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  return { start, end: endOfDay(end) };
}

/** Chart buckets: 7 last days / 4 last weeks / 12 months of current year. */
export function buildPeriodBuckets(period: ReportPeriod): PeriodBucket[] {
  const today = startOfDay(new Date());
  const buckets: PeriodBucket[] = [];

  if (period === "Harian") {
    for (let i = 6; i >= 0; i--) {
      const day = new Date(today);
      day.setDate(today.getDate() - i);
      buckets.push({
        key: `d-${day.getTime()}`,
        label: DAY_SHORT[day.getDay()],
        start: day,
        end: endOfDay(day),
      });
    }
    return buckets;
  }

  if (period === "Mingguan") {
    const thisWeek = startOfWeek(today);
    for (let i = 3; i >= 0; i--) {
      const start = new Date(thisWeek);
      start.setDate(thisWeek.getDate() - i * 7);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      buckets.push({
        key: `w-${start.getTime()}`,
        label: `${start.getDate()}/${start.getMonth() + 1}`,
        start,
        end: endOfDay(end),
      });
    }
    return buckets;
  }

  const year = today.getFullYear();
  for (let m = 0; m < 12; m++) {
    const start = new Date(year, m, 1);
    const end = new Date(year, m + 1, 0);
    buckets.push({
      key: `m-${year}-${m}`,
      label: MONTH_SHORT[m],
      start,
      end: endOfDay(end),
    });
  }
  return buckets;
}

export interface ChartPoint {
  name: string;
  income: number;
  expense: number;
}

/**
 * Aggregate real transactions into chart points (values in thousands of Rp,
 * matching the existing "Ribu Rp" axis). Empty periods are zero-filled.
 */
export function aggregateChartData(data: TransactionItem[], period: ReportPeriod): ChartPoint[] {
  const buckets = buildPeriodBuckets(period).map((b) => ({
    name: b.label,
    income: 0,
    expense: 0,
    start: b.start.getTime(),
    end: b.end.getTime(),
  }));

  data.forEach((tx) => {
    const d = txDate(tx);
    if (!d.getTime()) return;
    const t = d.getTime();
    const idx = buckets.findIndex((p) => t >= p.start && t <= p.end);
    if (idx < 0) return;

    const amt = Number(tx.amount) || 0;
    if (tx.type === "income") buckets[idx].income += amt;
    else if (tx.type === "expense") buckets[idx].expense += amt;
    else if (tx.type === "transfer") buckets[idx].expense += Number(tx.adminFee || 0);
  });

  return buckets.map((b) => ({
    name: b.name,
    income: Number.isFinite(b.income) ? Math.round(b.income / 1000) : 0,
    expense: Number.isFinite(b.expense) ? Math.round(b.expense / 1000) : 0,
  }));
}
