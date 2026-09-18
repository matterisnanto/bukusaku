
"use client";

import React, { useState } from "react";
import { X, Trash2, ArrowLeft, Calendar, Check, Plus, Camera, ChevronLeft, ChevronRight, Pencil, MoreHorizontal } from "lucide-react";
import { DompetItem } from "@/components/dashboard/DompetSlider";
import { TransactionItem } from "@/components/dashboard/RecentTransactions";

interface Props {
  isOpen: boolean;
  transaction: TransactionItem | null;
  dompets: DompetItem[];
  onClose: () => void;
  onSave: (updated: TransactionItem, original: TransactionItem) => void;
  onDelete: (deleted: TransactionItem) => void;
}

interface CustomCategory {
  id: string;
  label: string;
  icon: string;
  color: string;
  type: "income" | "expense";
}

const defaultCategories: CustomCategory[] = [
  { id: "gaji", label: "Gaji & Bonus", icon: "💰", color: "#6C5CE7", type: "income" },
  { id: "belanja", label: "Belanja & Hiburan", icon: "🛍️", color: "#EF4444", type: "expense" },
  { id: "transfer", label: "Biaya Transfer", icon: "💸", color: "#F59E0B", type: "expense" },
  { id: "makanan", label: "Makan & Minum", icon: "🍜", color: "#10B981", type: "expense" },
  { id: "transport", label: "Transportasi", icon: "🚗", color: "#3B82F6", type: "expense" },
  { id: "tagihan", label: "Tagihan", icon: "📋", color: "#EF4444", type: "expense" },
  { id: "penyesuaian", label: "Penyesuaian Saldo", icon: "⚙️", color: "#6B7280", type: "expense" },
  { id: "investasi", label: "Investasi", icon: "📈", color: "#10B981", type: "income" },
];

const colorChips = ["#6C5CE7", "#3B82F6", "#06B6D4", "#10B981", "#34D399", "#F59E0B"];
const iconOptions = ["🛒","🍔","✈️","🏥","🎬","📚","🏋️","💊","🎵","🏠","💻","📱","🎁","🐱","🧹","📞","☕","🧘","👶","🔑"];
const monthNames = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const dayLabels = ["S","S","R","K","J","S","M"];

function parseDateStr(dateStr: string): Date {
  if (dateStr === "Hari ini") return new Date();
  if (dateStr === "Kemarin") { const d = new Date(); d.setDate(d.getDate() - 1); return d; }
  const parts = dateStr.split(", ");
  if (parts.length === 2) {
    const tokens = parts[1].split(" ");
    if (tokens.length === 3) {
      const day = parseInt(tokens[0]);
      const mIdx = monthNames.indexOf(tokens[1]);
      const year = parseInt(tokens[2]);
      if (!isNaN(day) && mIdx >= 0 && !isNaN(year)) return new Date(year, mIdx, day);
    }
  }
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date() : d;
}

function formatDateFull(d: Date): string {
  const days = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
  return days[d.getDay()] + ", " + d.getDate() + " " + monthNames[d.getMonth()] + " " + d.getFullYear();
}

function formatShortDate(d: Date): string {
  return d.getDate() + " " + monthNames[d.getMonth()] + " " + d.getFullYear();
}

/* ========== DatePickerModal ========== */
function DatePickerModal({ date, onPick, onClose }: { date: string; onPick: (d: string) => void; onClose: () => void }) {
  const init = parseDateStr(date);
  const [vm, setVm] = useState(init.getMonth());
  const [vy, setVy] = useState(init.getFullYear());
  const [sel, setSel] = useState(init.getDate());
  const daysInMonth = new Date(vy, vm + 1, 0).getDate();
  const firstDow = new Date(vy, vm, 1).getDay();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  const prev = () => { if (vm === 0) { setVm(11); setVy(vy - 1); } else setVm(vm - 1); };
  const next = () => { if (vm === 11) { setVm(0); setVy(vy + 1); } else setVm(vm + 1); };
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-[#131823] border border-gray-800 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b border-gray-800">
          <p className="text-xs text-gray-400 mb-1">Pilih tanggal</p>
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-bold text-white">{formatShortDate(new Date(vy, vm, sel))}</span>
            <Pencil className="w-3.5 h-3.5 text-[#6C5CE7]" />
          </div>
        </div>
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <button type="button" onClick={prev} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800 text-gray-400"><ChevronLeft className="w-4 h-4" /></button>
          <button type="button" className="text-xs font-bold text-white">{monthNames[vm]} {vy} ▾</button>
          <button type="button" onClick={next} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800 text-gray-400"><ChevronRight className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-7 px-4 mb-1">
          {dayLabels.map((d, i) => <div key={i} className="text-center text-[10px] font-bold text-gray-500 py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 px-4 pb-2">
          {cells.map((cell, i) => (
            <button key={i} type="button" disabled={cell === null} onClick={() => cell && setSel(cell)}
              className={"aspect-square flex items-center justify-center rounded-full text-[11px] font-semibold transition-all " + (cell === null ? "" : cell === sel ? "bg-[#6C5CE7] text-white" : "text-gray-300 hover:bg-gray-800")}>
              {cell}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 p-4 border-t border-gray-800">
          <button type="button" onClick={onClose} className="py-2.5 rounded-xl bg-[#0B0E14] border border-gray-800 text-xs font-semibold text-gray-300">Batal</button>
          <button type="button" onClick={() => { onPick(formatDateFull(new Date(vy, vm, sel))); onClose(); }} className="py-2.5 rounded-xl bg-[#6C5CE7] text-xs font-bold text-white">Pilih</button>
        </div>
      </div>
    </div>
  );
}

/* ========== AllCategoriesSheet ========== */
function AllCategoriesSheet({ categories, active, onSelect, onClose }: { categories: CustomCategory[]; active: string; onSelect: (id: string) => void; onClose: () => void }) {
  const expense = categories.filter((c) => c.type === "expense");
  const income = categories.filter((c) => c.type === "income");
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-sm rounded-3xl bg-[#131823] border border-gray-800 max-h-[85vh] flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-center pt-3 pb-1"><div className="w-10 h-1 rounded-full bg-gray-600" /></div>
        <h3 className="text-sm font-bold text-white px-4 pb-3">Semua Kategori</h3>
        <div className="overflow-y-auto px-4 pb-6 space-y-4">
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Pengeluaran</p>
            <div className="space-y-1">
              {expense.map((c) => (
                <button key={c.id} type="button" onClick={() => { onSelect(c.id); onClose(); }}
                  className={"w-full flex items-center justify-between p-3 rounded-xl transition-all " + (active === c.id ? "bg-[#6C5CE7]/10 border border-[#6C5CE7]" : "bg-[#0B0E14] border border-gray-800 hover:border-gray-700")}>
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{c.icon}</span>
                    <span className="text-xs font-semibold text-white">{c.label}</span>
                  </div>
                  {active === c.id && <Check className="w-4 h-4 text-[#6C5CE7]" />}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Pemasukan</p>
            <div className="space-y-1">
              {income.map((c) => (
                <button key={c.id} type="button" onClick={() => { onSelect(c.id); onClose(); }}
                  className={"w-full flex items-center justify-between p-3 rounded-xl transition-all " + (active === c.id ? "bg-[#6C5CE7]/10 border border-[#6C5CE7]" : "bg-[#0B0E14] border border-gray-800 hover:border-gray-700")}>
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{c.icon}</span>
                    <span className="text-xs font-semibold text-white">{c.label}</span>
                  </div>
                  {active === c.id && <Check className="w-4 h-4 text-[#6C5CE7]" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ========== NewCategoryModal ========== */
function NewCategoryModal({ type: initType, onSave, onClose }: { type: "income" | "expense"; onSave: (cat: CustomCategory) => void; onClose: () => void }) {
  const [catType, setCatType] = useState<"income" | "expense">(initType);
  const [name, setName] = useState("");
  const [color, setColor] = useState(colorChips[0]);
  const [icon, setIcon] = useState(iconOptions[0]);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-[#131823] border border-gray-800 overflow-hidden flex flex-col max-h-[85vh]" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b border-gray-800 flex items-center justify-between shrink-0">
          <h3 className="text-sm font-bold text-white">Kategori Baru</h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-2 bg-[#0B0E14] p-1 rounded-xl">
            <button type="button" onClick={() => setCatType("expense")} className={"py-2 text-[11px] font-bold rounded-lg transition-all " + (catType === "expense" ? "bg-[#EF4444] text-white" : "text-gray-400")}>Pengeluaran</button>
            <button type="button" onClick={() => setCatType("income")} className={"py-2 text-[11px] font-bold rounded-lg transition-all " + (catType === "income" ? "bg-[#10B981] text-white" : "text-gray-400")}>Pemasukan</button>
          </div>
          <div className="flex items-center justify-center gap-3 p-4 rounded-xl bg-[#0B0E14] border border-gray-800">
            <span className="text-2xl">{icon}</span>
            <span className="text-sm font-bold text-white">{name || "Nama Kategori"}</span>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] font-bold text-gray-400 tracking-wide">NAMA KATEGORI</label>
              <span className="text-[10px] text-gray-500">{name.length}/30</span>
            </div>
            <input type="text" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2.5 text-xs rounded-xl bg-[#0B0E14] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]" placeholder="Masukkan nama kategori..." />
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-400 tracking-wide mb-2 block">WARNA AKSEN</label>
            <div className="flex gap-2.5">
              {colorChips.map((c) => (
                <button key={c} type="button" onClick={() => setColor(c)} className="relative w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: c }}>
                  {color === c && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-400 tracking-wide mb-2 block">IKON</label>
            <div className="grid grid-cols-5 gap-2">
              {iconOptions.map((ic) => (
                <button key={ic} type="button" onClick={() => setIcon(ic)} className={"aspect-square flex items-center justify-center rounded-xl text-lg border transition-all " + (icon === ic ? "bg-[#6C5CE7]/15 border-[#6C5CE7]" : "bg-[#0B0E14] border-gray-800 hover:border-gray-700")}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4 border-t border-gray-800 shrink-0">
          <button type="button" onClick={onClose} className="py-2.5 rounded-xl bg-[#0B0E14] border border-gray-800 text-xs font-semibold text-gray-300">Batal</button>
          <button type="button" disabled={!name.trim()} onClick={() => { onSave({ id: "custom_" + Date.now(), label: name.trim(), icon, color, type: catType }); onClose(); }} className="py-2.5 rounded-xl bg-[#6C5CE7] text-xs font-bold text-white disabled:opacity-40">Simpan</button>
        </div>
      </div>
    </div>
  );
}

/* ========== ModalEditForm ========== */
function ModalEditForm({ transaction, dompets, onClose, onSave, onDelete }: Omit<Props, "isOpen"> & { transaction: TransactionItem }) {
  const [type, setType] = useState<"income" | "expense">(transaction.type === "income" ? "income" : "expense");
  const [amount, setAmount] = useState(transaction.amount.toString());
  const [dompetName, setDompetName] = useState(transaction.dompetName || dompets[0]?.name || "");
  const [category, setCategory] = useState(transaction.category?.toLowerCase() || "makanan");
  const [note, setNote] = useState(transaction.note || "");
  const [date, setDate] = useState(transaction.date || "Hari ini");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [allCategories, setAllCategories] = useState<CustomCategory[]>(defaultCategories);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount.replace(/\\D/g, "")) || 0;
    if (num <= 0) return;
    onSave({ ...transaction, type, amount: num, dompetName, category, note, date }, transaction);
    onClose();
  };

  const activeColor = type === "income" ? "#10B981" : "#EF4444";
  const displayedCats = allCategories.filter((c) => c.type === type).slice(0, 6);

  return (
    <div className="w-full max-w-sm rounded-2xl bg-[#0B0E14] border border-gray-800 text-white overflow-hidden flex flex-col max-h-[90vh]">
      <div className="flex items-center justify-between px-4 py-3 bg-[#131823] border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-2">
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-white"><ArrowLeft className="w-5 h-5" /></button>
          <h2 className="text-sm font-bold">Edit Transaksi</h2>
        </div>
        <button type="button" onClick={() => setConfirmDelete(true)} className="text-[#EF4444] hover:bg-red-500/10 p-1.5 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>

      <div className="overflow-y-auto p-4 space-y-4">
        {confirmDelete ? (
          <div className="py-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-[#EF4444] flex items-center justify-center mx-auto"><Trash2 className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-bold text-white">Hapus Transaksi ini?</p>
              <p className="text-[11px] text-gray-400 mt-1">Transaksi akan dihapus dan saldo dompet akan dikembalikan.</p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button type="button" onClick={() => setConfirmDelete(false)} className="py-2.5 rounded-xl bg-[#131823] border border-gray-800 text-xs font-semibold text-gray-300">Batal</button>
              <button type="button" onClick={() => { onDelete(transaction); onClose(); }} className="py-2.5 rounded-xl bg-[#EF4444] hover:bg-red-700 text-xs font-bold text-white transition-colors">Hapus</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 bg-[#131823] p-1 rounded-xl border border-gray-800">
              <button type="button" onClick={() => setType("expense")} className={"py-2 text-xs font-bold rounded-lg transition-all " + (type === "expense" ? "bg-[#EF4444] text-white shadow-lg shadow-red-500/20" : "text-gray-400 hover:text-gray-200")}>Pengeluaran</button>
              <button type="button" onClick={() => setType("income")} className={"py-2 text-xs font-bold rounded-lg transition-all " + (type === "income" ? "bg-[#10B981] text-white shadow-lg shadow-emerald-500/20" : "text-gray-400 hover:text-gray-200")}>Pemasukan</button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[#131823] border border-gray-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#6C5CE7]/10 flex items-center justify-center text-[#6C5CE7]"><Calendar className="w-4 h-4" /></div>
                <div>
                  <p className="text-[10px] text-gray-400">Tanggal Transaksi</p>
                  <p className="text-xs font-semibold text-white">{date}</p>
                </div>
              </div>
              <button type="button" onClick={() => setShowDatePicker(true)} className="text-[11px] font-medium text-[#6C5CE7] hover:underline">Ubah</button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 tracking-wide">NOMINAL TRANSAKSI</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-semibold">Rp</span>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full pl-8 pr-3 py-3 text-lg font-bold rounded-xl bg-[#131823] border border-gray-800 focus:outline-none focus:border-[#6C5CE7] transition-colors" style={{ color: activeColor }} required />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 tracking-wide">PILIH DOMPET</label>
              <div className="grid grid-cols-1 gap-2">
                {dompets.map((d) => (
                  <button key={d.id} type="button" onClick={() => setDompetName(d.name)} className={"flex items-center justify-between p-3 rounded-xl border transition-all " + (dompetName === d.name ? "bg-[#131823] border-[#6C5CE7] shadow-sm shadow-[#6C5CE7]/10" : "bg-[#131823] border-gray-800 hover:border-gray-700")}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-bold" style={{ backgroundColor: d.color }}>{d.name.charAt(0)}</div>
                      <span className="text-xs font-semibold text-white">{d.name}</span>
                    </div>
                    {dompetName === d.name && <div className="w-5 h-5 rounded-full bg-[#6C5CE7] flex items-center justify-center"><Check className="w-3 h-3 text-white" /></div>}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 tracking-wide">KATEGORI</label>
              <div className="grid grid-cols-2 gap-2">
                {displayedCats.map((cat) => (
                  <button key={cat.id} type="button" onClick={() => setCategory(cat.id)} className={"relative flex items-center justify-center gap-1.5 p-3 rounded-xl border text-[11px] font-semibold transition-all " + (category === cat.id ? "bg-[#131823] border-[#6C5CE7] text-white shadow-sm shadow-[#6C5CE7]/10" : "bg-[#131823] border-gray-800 text-gray-400 hover:text-gray-200")}>
                    <span>{cat.icon}</span>
                    <span className="truncate">{cat.label}</span>
                    {category === cat.id && <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#6C5CE7] flex items-center justify-center"><Check className="w-2.5 h-2.5 text-white" /></div>}
                  </button>
                ))}
                <button type="button" onClick={() => setShowAllCategories(true)} className="flex items-center justify-center gap-1 p-3 rounded-xl border border-dashed border-gray-700 text-[11px] font-semibold text-gray-400 hover:text-gray-200 hover:border-gray-600 transition-all">
                  <MoreHorizontal className="w-4 h-4 mb-10" /> Lainnya
                </button>
                <button type="button" onClick={() => setShowNewCategory(true)} className="flex items-center justify-center gap-1 p-3 rounded-xl border border-dashed border-gray-700 text-[11px] font-semibold text-gray-400 hover:text-gray-200 hover:border-gray-600 transition-all">
                  <Plus className="w-3.5 h-3.5" /> Tambah
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 tracking-wide">CATATAN (OPSIONAL)</label>
              <div className="relative">
                <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className="w-full px-3 pr-8 py-2.5 text-xs rounded-xl bg-[#131823] border border-gray-800 text-white focus:outline-none focus:border-[#6C5CE7]" placeholder="Tambahkan keterangan..." />
                {note && <button type="button" onClick={() => setNote("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"><X className="w-3.5 h-3.5" /></button>}
              </div>
            </div>

            <button type="button" className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-[#131823] border border-dashed border-gray-700 text-[11px] font-semibold text-gray-400 hover:text-gray-200 hover:border-gray-600 transition-all"><Camera className="w-4 h-4" /> Tambah Foto Nota</button>

            <button type="submit" className="w-full py-3 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] text-xs font-bold text-white transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-[#6C5CE7]/20"><Check className="w-4 h-4" /> Perbarui Transaksi</button>
          </form>
        )}
      </div>

      {showDatePicker && <DatePickerModal date={date} onPick={setDate} onClose={() => setShowDatePicker(false)} />}
      {showAllCategories && <AllCategoriesSheet categories={allCategories} active={category} onSelect={setCategory} onClose={() => setShowAllCategories(false)} />}
      {showNewCategory && <NewCategoryModal type={type} onSave={(cat) => { setAllCategories((p) => [...p, cat]); setCategory(cat.id); }} onClose={() => setShowNewCategory(false)} />}
    </div>
  );
}

/* ========== ModalEditTransaksi ========== */
export function ModalEditTransaksi({ isOpen, transaction, dompets, onClose, onSave, onDelete }: Props) {
  if (!isOpen || !transaction) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
      <ModalEditForm key={transaction.id} transaction={transaction} dompets={dompets} onClose={onClose} onSave={onSave} onDelete={onDelete} />
    </div>
  );
}



