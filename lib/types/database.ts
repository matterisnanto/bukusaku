export interface DbWallet {
  id: string;
  user_id: string;
  name: string;
  balance: number;
  is_primary: boolean;
  icon: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface DbTransaction {
  id: string;
  user_id: string;
  wallet_id: string;
  target_wallet_id: string | null;
  type: "pemasukan" | "pengeluaran" | "transfer" | "penyesuaian";
  amount: number;
  admin_fee: number;
  category: string;
  note: string | null;
  receipt_url: string | null;
  date: string;
  created_at: string;
  // Joined fields (optional)
  wallet_name?: string;
  target_wallet_name?: string;
}

export interface DbCategory {
  id: string;
  user_id: string | null;
  name: string;
  type: string;
  icon: string | null;
  color: string | null;
  created_at: string;
}

// App-level types that map from DB types to UI types
export interface DompetItem {
  id: string;
  name: string;
  balance: number;
  type: "bank" | "cash" | "ewallet";
  color: string;
  is_primary?: boolean;
}

export interface TransactionItem {
  id: string;
  category: string;
  note: string;
  dompetName: string;
  amount: number;
  type: "income" | "expense";
  date: string;
  wallet_id?: string;
  raw_date?: string;
}

export function mapDbWalletToApp(w: DbWallet): DompetItem {
  const typeMap: Record<string, DompetItem["type"]> = {
    bank: "bank",
    cash: "cash",
    ewallet: "ewallet",
    debit: "bank",
    e_wallet: "ewallet",
  };
  return {
    id: w.id,
    name: w.name,
    balance: Number(w.balance),
    type: typeMap[w.icon] || "cash",
    color: w.color,
    is_primary: w.is_primary,
  };
}

export function mapDbTransactionToApp(tx: DbTransaction): TransactionItem {
  return {
    id: tx.id,
    category: tx.category,
    note: tx.note || tx.category,
    dompetName: tx.wallet_name || "Dompet",
    amount: Number(tx.amount),
    type: tx.type === "pemasukan" ? "income" : "expense",
    date: formatRelativeDate(tx.date),
  };
}

function formatRelativeDate(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);

  if (diffMin < 1) return "Baru saja";
  if (diffMin < 60) return `${diffMin} menit lalu`;
  if (diffHr < 24) return `${diffHr} jam lalu`;

  const dayMs = 86400000;
  const diffDay = Math.floor(diffMs / dayMs);
  if (diffDay === 1) return "Kemarin";
  if (diffDay < 7) return `${diffDay} hari lalu`;

  const months = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  return `${d.getDate()} ${months[d.getMonth()]}, ${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
}
