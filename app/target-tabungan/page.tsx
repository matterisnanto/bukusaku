"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, PiggyBank, Plus, Target, Wallet, Trash2, Calendar } from "lucide-react";
import { useSavingsGoals } from "@/hooks/useSavingsGoals";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { ModalShell } from "@/components/modals/ModalShell";

const ICON_OPTIONS = [
  { label: "Celengan", value: "PiggyBank" },
  { label: "Target", value: "Target" },
  { label: "Dompet", value: "Wallet" },
  { label: "Kalender", value: "Calendar" },
];
const COLOR_OPTIONS = ["#6C5CE7","#10B981","#EF4444","#F59E0B","#3B82F6","#EC4899","#8B5CF6","#06B6D4"];
const ICON_MAP: Record<string, React.FC<{ className?: string; style?: React.CSSProperties }>> = { PiggyBank, Target, Wallet, Calendar };

export default function TargetTabunganPage() {
  const { goals, totalCurrent, totalTarget, loading, addGoal, depositToGoal, deleteGoal } = useSavingsGoals();
  const { dompets } = useSupabaseData();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositWalletId, setDepositWalletId] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [formName, setFormName] = useState("");
  const [formTarget, setFormTarget] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formIcon, setFormIcon] = useState("PiggyBank");
  const [formColor, setFormColor] = useState("#6C5CE7");

  const fmt = (v: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);
  const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalCurrent / totalTarget) * 100)) : 0;

  const handleAdd = async () => {
    if (!formName.trim() || !formTarget) return;
    setSaving(true);
    try {
      await addGoal({ name: formName.trim(), targetAmount: Number(formTarget), targetDate: formDate || undefined, icon: formIcon, color: formColor });
      setShowAddModal(false);
      setFormName(""); setFormTarget(""); setFormDate(""); setFormIcon("PiggyBank"); setFormColor("#6C5CE7");
    } catch (err) { alert(err instanceof Error ? err.message : "Gagal"); }
    finally { setSaving(false); }
  };

  const handleDeposit = async () => {
    if (!depositGoalId || !depositWalletId || !depositAmount) return;
    setSaving(true);
    try {
      await depositToGoal(depositGoalId, Number(depositAmount), depositWalletId);
      setShowDepositModal(false);
      setDepositGoalId(null); setDepositWalletId(""); setDepositAmount("");
    } catch (err) { alert(err instanceof Error ? err.message : "Gagal"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus target "${name}"?`)) return;
    try { await deleteGoal(id); } catch (err) { alert(err instanceof Error ? err.message : "Gagal"); }
  };

  return (<div className="flex-1 min-h-screen dark:text-white text-slate-900 pb-32">
    <div className="sticky top-0 z-40 px-4 py-4 dark:bg-[#0B0E14]/95 bg-white/95 backdrop-blur-md border-b dark:border-gray-800 border-slate-200">
      <div className="flex items-center gap-3">
        <Link href="/" className="p-2 rounded-xl dark:bg-[#131823] bg-white dark:border-gray-800 border-slate-200 border">
          <ArrowLeft className="w-4 h-4 dark:text-gray-300 text-slate-600" />
        </Link>
        <h1 className="text-base font-bold">Target Tabungan</h1>
      </div>
    </div>
    <div className="px-4 py-6 space-y-6">
      <div className="p-5 rounded-2xl dark:bg-[#131823] bg-white dark:border-gray-800 border-slate-200 border shadow-sm dark:shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-36 h-36 bg-[#6C5CE7]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-[#6C5CE7]/10 border border-[#6C5CE7]/20 flex items-center justify-center">
            <PiggyBank className="w-5 h-5 text-[#6C5CE7]" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 dark:text-gray-400 font-medium tracking-wide uppercase">Total Terkumpul</p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{fmt(totalCurrent)}</p>
          </div>
        </div>
        {totalTarget > 0 && (<>
          <div className="w-full h-2 dark:bg-[#0B0E14] bg-slate-100 rounded-full overflow-hidden mt-2">
            <div className="h-full bg-[#6C5CE7] rounded-full transition-all duration-500" style={{ width: `${overallPct}%` }} />
          </div>
          <div className="flex justify-between mt-1.5">
            <p className="text-[10px] dark:text-gray-400 text-slate-500">{overallPct}% dari {fmt(totalTarget)}</p>
            <p className="text-[10px] dark:text-gray-400 text-slate-500">{goals.length} Target</p>
          </div>
        </>)}
        {goals.length === 0 && <p className="text-[11px] dark:text-gray-400 text-slate-500 mt-1">Mulai membuat target tabungan pertamamu!</p>}
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-600 dark:text-gray-300">Daftar Target</h3>
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1 text-[11px] font-medium text-[#6C5CE7] hover:underline">
            <Plus className="w-3.5 h-3.5" /> Tambah
          </button>
        </div>
        {loading && <div className="space-y-3">{[1, 2].map((i) => (<div key={i} className="h-24 rounded-2xl dark:bg-[#131823] bg-white animate-pulse" />))}</div>}
        {!loading && goals.length === 0 && (
          <div className="text-center py-10 space-y-3">
            <div className="w-14 h-14 rounded-2xl dark:bg-[#131823] bg-white border dark:border-gray-800 border-slate-200 flex items-center justify-center mx-auto">
              <PiggyBank className="w-7 h-7 text-slate-300 dark:text-gray-600" />
            </div>
            <p className="text-xs text-slate-500 dark:text-gray-400">Belum ada target tabungan</p>
            <button onClick={() => setShowAddModal(true)} className="text-[11px] font-bold text-[#6C5CE7] hover:underline">+ Buat Target Pertama</button>
          </div>
        )}
        {!loading && goals.map((goal) => {
          const pct = goal.targetAmount > 0 ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) : 0;
          const Ic = ICON_MAP[goal.icon] || PiggyBank;
          return (
            <div key={goal.id} className="p-4 rounded-2xl dark:bg-[#131823] bg-white dark:border-gray-800 border-slate-200 border shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center border" style={{ backgroundColor: `${goal.color}15`, borderColor: `${goal.color}30` }}>
                    <Ic className="w-5 h-5" style={{ color: goal.color }} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{goal.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-gray-400 mt-0.5">{fmt(goal.currentAmount)} / {fmt(goal.targetAmount)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => { setDepositGoalId(goal.id); setDepositWalletId(dompets[0]?.id || ""); setShowDepositModal(true); }}
                    className="p-1.5 rounded-lg dark:bg-[#0B0E14] bg-slate-100 border dark:border-gray-800 border-slate-200 text-[#10B981] hover:bg-[#10B981]/10 transition-colors" title="Setor">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(goal.id, goal.name)}
                    className="p-1.5 rounded-lg dark:bg-[#0B0E14] bg-slate-100 border dark:border-gray-800 border-slate-200 text-red-500 hover:bg-red-500/10 transition-colors" title="Hapus">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="mt-3">
                <div className="w-full h-1.5 dark:bg-[#0B0E14] bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: goal.color }} />
                </div>
                <div className="flex justify-between mt-1">
                  <p className="text-[10px] dark:text-gray-500 text-slate-400">{pct}%</p>
                  {goal.targetDate && (<p className="text-[10px] dark:text-gray-500 text-slate-400 flex items-center gap-1"><Calendar className="w-2.5 h-2.5" />{new Date(goal.targetDate).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</p>)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>

    {/* MODAL TAMBAH TARGET */}
    <ModalShell isOpen={showAddModal} onClose={() => setShowAddModal(false)} maxWidth="max-w-sm">
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <PiggyBank className="w-5 h-5 text-[#6C5CE7]" />
          <h2 className="text-sm font-bold text-white">Tambah Target Baru</h2>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Nama Target</label>
          <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)}
            placeholder="Dana Darurat, HP Baru..." className="w-full p-3 rounded-xl bg-[#0B0E14] border border-gray-800 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#6C5CE7]" />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Nominal Target (Rp)</label>
          <input type="number" value={formTarget} onChange={(e) => setFormTarget(e.target.value)}
            placeholder="5000000" min={0} className="w-full p-3 rounded-xl bg-[#0B0E14] border border-gray-800 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#6C5CE7]" />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tanggal Target (Opsional)</label>
          <input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)}
            className="w-full p-3 rounded-xl bg-[#0B0E14] border border-gray-800 text-xs text-white focus:outline-none focus:border-[#6C5CE7]" />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Ikon</label>
          <div className="grid grid-cols-4 gap-2">
            {ICON_OPTIONS.map((opt) => {
              const Ic = ICON_MAP[opt.value] || PiggyBank;
              return (
                <button key={opt.value} onClick={() => setFormIcon(opt.value)}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border transition-all ${formIcon === opt.value ? "border-[#6C5CE7] bg-[#6C5CE7]/10 text-[#6C5CE7]" : "border-gray-800 bg-[#0B0E14] text-gray-400 hover:border-gray-600"}`}>
                  <Ic className="w-4 h-4" />
                  <span className="text-[9px] font-medium">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Warna</label>
          <div className="flex gap-2 flex-wrap">
            {COLOR_OPTIONS.map((c) => (
              <button key={c} onClick={() => setFormColor(c)}
                className={`w-8 h-8 rounded-full border-2 transition-all ${formColor === c ? "border-white scale-110" : "border-transparent"}`}
                style={{ backgroundColor: c }} />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button onClick={() => setShowAddModal(false)} className="py-2.5 rounded-xl bg-gray-800 text-[11px] font-bold text-gray-300">Batal</button>
          <button onClick={handleAdd} disabled={saving || !formName.trim() || !formTarget}
            className="py-2.5 rounded-xl bg-[#6C5CE7] text-[11px] font-bold text-white disabled:opacity-50 transition-all">
            {saving ? "Menyimpan..." : "Simpan Target"}
          </button>
        </div>
      </div>
    </ModalShell>

    {/* MODAL SETOR/DEPOSIT */}
    <ModalShell isOpen={showDepositModal} onClose={() => setShowDepositModal(false)} maxWidth="max-w-sm">
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Wallet className="w-5 h-5 text-[#10B981]" />
          <h2 className="text-sm font-bold text-white">Setor ke Target</h2>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Nominal Setor (Rp)</label>
          <input type="number" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)}
            placeholder="100000" min={0} className="w-full p-3 rounded-xl bg-[#0B0E14] border border-gray-800 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#10B981]" />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Ambil Dari Dompet</label>
          <div className="grid grid-cols-2 gap-2">
            {dompets.map((w) => (
              <button key={w.id} onClick={() => setDepositWalletId(w.id)}
                className={`p-3 rounded-xl border text-left transition-all ${depositWalletId === w.id ? "border-[#10B981] bg-[#10B981]/10" : "border-gray-800 bg-[#0B0E14] hover:border-gray-600"}`}>
                <p className="text-[10px] font-bold text-white truncate">{w.name}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{fmt(w.balance)}</p>
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button onClick={() => setShowDepositModal(false)} className="py-2.5 rounded-xl bg-gray-800 text-[11px] font-bold text-gray-300">Batal</button>
          <button onClick={handleDeposit} disabled={saving || !depositAmount || !depositWalletId}
            className="py-2.5 rounded-xl bg-[#10B981] text-[11px] font-bold text-white disabled:opacity-50 transition-all">
            {saving ? "Memproses..." : "Setor Sekarang"}
          </button>
        </div>
      </div>
    </ModalShell>
  </div>);
}