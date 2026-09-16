const fs = require("fs");
const filePath = "c:/xampp/htdocs/bukusaku/hooks/useSupabaseData.ts";

const part3 = `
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
        id: data.id, name: data.name, balance: Number(data.balance) || 0,
        type: mapType(data.icon), color: data.color, is_primary: data.is_primary,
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

  const transferBetweenWallets = useCallback(async (fromId: string, toId: string, amount: number, adminFee: number, note?: string, date?: string) => {
    const { data: { user: cu }, error: authError } = await supabase.auth.getUser();
    if (authError || !cu) throw new Error("Pengguna belum terautentikasi");
    const ins: Record<string, unknown> = {
      user_id: cu.id, wallet_id: fromId, target_wallet_id: toId,
      type: "transfer", amount, admin_fee: adminFee,
      category: "transfer", note: note || "Transfer antar dompet",
    };
    if (date) ins.date = date;
    const { error } = await supabase.from("transactions").insert(ins);
    if (error) throw new Error("Gagal melakukan transfer: " + error.message);
    await fetchAll();
  }, [supabase, fetchAll]);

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
    addTransaction, updateTransaction, deleteTransaction,
    transferBetweenWallets, editProfile, signOut,
  };
}
`;
fs.appendFileSync(filePath, part3, "utf8");
console.log("Part 3 written. File complete.");
