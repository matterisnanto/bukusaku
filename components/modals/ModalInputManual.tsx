"use client";
import React, { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import { useSupabaseData } from "@/hooks/useSupabaseData";

const CATS = [
  { id: "gaji", label: "Gaji", icon: "💰", type: "income" }, { id: "investasi", label: "Invest", icon: "📈", type: "income" },
  { id: "belanja", label: "Belanja", icon: "🛍️", type: "expense" }, { id: "makanan", label: "Makan", icon: "🍜", type: "expense" },
  { id: "transport", label: "Trans", icon: "🚗", type: "expense" }, { id: "tagihan", label: "Tagih", icon: "📋", type: "expense" },
  { id: "transfer", label: "Xfer", icon: "💸", type: "expense" }, { id: "lain", label: "Lain", icon: "❓", type: "expense" },
];

export function ModalInputManual({ isOpen, dompets, onClose, onSave }: any) {
  const { addTransaction, refresh } = useSupabaseData();
  const [type, setType] = useState<any>("expense");
  const [amount, setAmount] = useState("");
  const [walletId, setWalletId] = useState("");
  const [category, setCategory] = useState("makanan");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (dompets?.length > 0 && !walletId) setWalletId(dompets[0].id); }, [dompets, walletId]);
  if (!isOpen) return null;

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const num = parseInt(amount.replace(/\D/g, "")) || 0;
    if (num <= 0) return alert("Nominal!");
    setLoading(true);
    try {
      const tx = { wallet_id: walletId, dompetId: walletId, category, note: note || category, amount: num, type: type, date: new Date(date).toISOString() };
      onSave ? await onSave(tx) : (await addTransaction({...tx, type: type === "income" ? "pemasukan" : "pengeluaran"}), await refresh());
      onClose(); setAmount(""); setNote("");
    } catch (err: any) { alert(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-[#131823] border border-gray-800 rounded-3xl w-full max-w-md p-6 shadow-2xl h-auto max-h-[88vh] overflow-y-auto">
        <div className="flex justify-between mb-6"><h2 className="text-sm font-bold">Tambah Transaksi</h2><button onClick={onClose}><X className="w-5 h-5 text-gray-500"/></button></div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-2 bg-[#0B0E14] p-1 rounded-xl border border-gray-800">
            <button type="button" onClick={() => {setType("expense"); setCategory("makanan");}} className={`py-2 text-xs font-bold rounded-lg ${type==="expense"?"bg-[#EF4444] text-white":"text-gray-400"}`}>Pengeluaran</button>
            <button type="button" onClick={() => {setType("income"); setCategory("gaji");}} className={`py-2 text-xs font-bold rounded-lg ${type==="income"?"bg-[#10B981] text-white":"text-gray-400"}`}>Pemasukan</button>
          </div>
          <div className="text-center py-4 bg-[#0B0E14] rounded-2xl border border-gray-800">
            <label className="text-[10px] font-bold text-gray-500 block mb-1">NOMINAL</label>
            <div className="flex justify-center gap-2"><span className="text-xl font-bold text-gray-400">Rp</span>
              <input type="text" value={amount} onChange={e=>setAmount(e.target.value.replace(/\D/g,"")?parseInt(e.target.value.replace(/\D/g,"")).toLocaleString("id-ID"):"")} className="bg-transparent text-3xl font-black text-white w-48 text-center outline-none" placeholder="0"/>
            </div>
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">{dompets?.map((d:any)=>(
              <button key={d.id} type="button" onClick={()=>setWalletId(d.id)} className={`relative p-3 rounded-xl border text-left ${walletId===d.id?"border-[#6C5CE7] bg-[#131823]":"border-gray-800 bg-[#0B0E14] text-gray-400"}`}>
                <p className="text-[10px] font-bold truncate">{d.name}</p><p className="text-[9px] opacity-60">Rp {d.balance.toLocaleString("id-ID")}</p>
                {walletId===d.id && <div className="absolute top-2 right-2 w-3 h-3 bg-[#6C5CE7] rounded-full flex items-center justify-center"><Check className="w-2 h-2 text-white"/></div>}
              </button>))}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">{CATS.filter(c=>c.type===type).map(cat=>(
            <button key={cat.id} type="button" onClick={()=>setCategory(cat.id)} className={`flex flex-col items-center gap-1 p-2 rounded-xl border ${category===cat.id?"border-[#6C5CE7] bg-[#131823] text-white":"border-gray-800 bg-[#0B0E14] text-gray-400"}`}>
              <span className="text-xl">{cat.icon}</span><span className="text-[9px] truncate w-full text-center">{cat.label}</span>
            </button>))}
          </div>
          <div className="grid grid-cols-2 gap-3 pb-2">
            <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="bg-[#0B0E14] border border-gray-800 rounded-xl p-2 text-xs text-white outline-none"/>
            <input type="text" value={note} onChange={e=>setNote(e.target.value)} className="bg-[#0B0E14] border border-gray-800 rounded-xl p-2 text-xs text-white outline-none" placeholder="Catatan..."/>
          </div>
          <button type="submit" disabled={loading||!amount} className="w-full py-3 bg-[#6C5CE7] text-white font-bold text-xs rounded-2xl shadow-lg shadow-[#6C5CE7]/20 disabled:opacity-50">{loading?"...":"Simpan Transaksi"}</button>
        </form>
      </div>
    </div>
  );
}
