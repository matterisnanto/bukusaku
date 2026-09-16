const fs = require("fs");
const filePath = "c:/xampp/htdocs/bukusaku/hooks/useSupabaseData.ts";

const part2 = `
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
        .eq("user_id", cu.id)
        .order("is_primary", { ascending: false });

      if (walletsError) {
        throw new Error("Gagal mengambil data dompet: " + walletsError.message);
      }

      const walletRows = walletsData || [];
      setDompets(
        walletRows.map((w2: Record<string, unknown>) => ({
          id: w2.id as string,
          name: w2.name as string,
          balance: Number(w2.balance) || 0,
          type: mapType(w2.icon as string),
          color: w2.color as string,
          is_primary: (w2.is_primary as boolean) ?? false,
        }))
      );

      const { data: txsData, error: txsError } = await supabase
        .from("transactions")
        .select("*, wallets!source_wallet(name)")
        .eq("user_id", cu.id)
        .order("date", { ascending: false })
        .limit(100);

      if (txsError) {
        throw new Error("Gagal mengambil data transaksi: " + txsError.message);
      }

      const txRows = txsData || [];
      setTransactions(
        txRows.map((tx: Record<string, unknown>) => {
          const wn = tx.wallets;
          const wName =
            wn && typeof wn === "object" && wn !== null && "name" in wn
              ? String((wn as { name: string }).name)
              : "Dompet";
          return {
            id: tx.id as string,
            category: tx.category as string,
            note: (tx.note as string) || (tx.category as string),
            dompetName: wName,
            amount: Number(tx.amount) || 0,
            type: (tx.type === "pemasukan" ? "income" : "expense") as "income" | "expense",
            date: fmtDate(tx.date as string),
            wallet_id: tx.wallet_id as string,
            raw_date: tx.date as string,
          };
        })
      );

      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();

      const monthlyTxs = txRows.filter(
        (tx: Record<string, unknown>) =>
          (tx.date as string) >= monthStart &&
          (tx.date as string) <= monthEnd &&
          (tx.type === "pemasukan" || tx.type === "pengeluaran")
      );

      setTotalPemasukan(
        monthlyTxs
          .filter((tx: Record<string, unknown>) => tx.type === "pemasukan")
          .reduce((acc: number, tx: Record<string, unknown>) => acc + (Number(tx.amount) || 0), 0)
      );
      setTotalPengeluaran(
        monthlyTxs
          .filter((tx: Record<string, unknown>) => tx.type === "pengeluaran")
          .reduce((acc: number, tx: Record<string, unknown>) => acc + (Number(tx.amount) || 0), 0)
      );
    } catch (err: unknown) {
      const message = extractErrorMessage(err);
      console.error("Fetch error detail:", message, (err as Record<string, unknown>)?.stack ?? "");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => { fetchAll(); }, [fetchAll]);
`;
fs.appendFileSync(filePath, part2, "utf8");
console.log("Part 2 written");
