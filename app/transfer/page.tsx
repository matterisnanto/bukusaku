"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Calendar, 
  Pencil, 
  Wallet,
  Check,
  CreditCard,
  Banknote
} from "lucide-react";
import { DompetItem } from "@/lib/types/database";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { VoiceInputButton } from "@/components/ui/VoiceInputButton";
import type { ParsedVoiceCommand } from "@/hooks/useVoiceInput";

// Date Picker Modal Component
function DatePickerModal({
  isOpen,
  onClose,
  onSelect,
  selectedDate,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (date: Date) => void;
  selectedDate: Date;
}) {
  if (!isOpen) return null;

  const [currentMonth, setCurrentMonth] = useState(selectedDate);
  const today = new Date();

  const monthNames = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const isSelected = (day: number) => {
    return (
      selectedDate.getDate() === day &&
      selectedDate.getMonth() === currentMonth.getMonth() &&
      selectedDate.getFullYear() === currentMonth.getFullYear()
    );
  };

  const isToday = (day: number) => {
    return (
      today.getDate() === day &&
      today.getMonth() === currentMonth.getMonth() &&
      today.getFullYear() === currentMonth.getFullYear()
    );
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-xs bg-[#131823] border border-gray-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Pilih Tanggal</h3>
          <button onClick={onClose} className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            ←
          </button>
          <span className="text-xs font-semibold text-white">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </span>
          <button
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            →
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
            <div key={d} className="text-[10px] font-medium text-gray-500 py-1">{d}</div>
          ))}
          {emptyDays.map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {days.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => {
                onSelect(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day));
                onClose();
              }}
              className={`aspect-square rounded-lg text-[11px] font-medium transition-colors ${
                isSelected(day)
                  ? "bg-[#6C5CE7] text-white"
                  : isToday(day)
                  ? "bg-[#6C5CE7]/20 text-[#6C5CE7]"
                  : "text-gray-300 hover:bg-gray-800"
              }`}
            >
              {day}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TransferPage() {
  const router = useRouter();
  const { dompets, transferBetweenWallets } = useSupabaseData();

  const [fromId, setFromId] = useState(dompets[0]?.id || "");
  const [toId, setToId] = useState(dompets[1]?.id || dompets[0]?.id || "");
  const [amount, setAmount] = useState("");
  const [adminFee, setAdminFee] = useState(0);
  const [note, setNote] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync when dompets load
  React.useEffect(() => {
    if (dompets.length > 0 && !fromId) setFromId(dompets[0].id);
    if (dompets.length > 1 && (!toId || toId === fromId)) {
      const other = dompets.find((d) => d.id !== (fromId || dompets[0].id));
      if (other) setToId(other.id);
    }
  }, [dompets, fromId, toId]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getIcon = (type: DompetItem["type"]) => {
    switch (type) {
      case "bank":
        return CreditCard;
      case "cash":
        return Banknote;
      default:
        return Wallet;
    }
  };

  const formatDateDisplay = (date: Date) => {
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    const options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
    const dateStr = date.toLocaleDateString("id-ID", options);
    return isToday ? `Hari ini, ${dateStr}` : dateStr;
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(e.target.value.replace(/\D/g, ""));
  };

  const displayAmount = useMemo(() => {
    return formatCurrency(Number(amount) || 0);
  }, [amount]);

  const totalCost = useMemo(() => {
    return (Number(amount) || 0) + adminFee;
  }, [amount, adminFee]);

  const selectedFromWallet = useMemo(() => {
    return dompets.find(d => d.id === fromId);
  }, [dompets, fromId]);

  const isInsufficientBalance = useMemo(() => {
    return selectedFromWallet ? totalCost > selectedFromWallet.balance : false;
  }, [selectedFromWallet, totalCost]);

  const availableToDompets = dompets.filter((d) => d.id !== fromId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount) || 0;
    if (numAmount <= 0 || fromId === toId) return;

    setIsSubmitting(true);
    try {
      await transferBetweenWallets(fromId, toId, numAmount, Number(adminFee), note || undefined, selectedDate.toISOString());
      alert("Transfer Berhasil!");
      router.refresh();
      router.push("/dompet");
    } catch (err) {
      alert("Gagal melakukan transfer: " + (err instanceof Error ? err.message : String(err)));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Apply parsed voice command to form state
  const handleVoiceResult = (parsed: ParsedVoiceCommand) => {
    if (parsed.amount > 0) setAmount(String(parsed.amount));
    if (parsed.note) setNote(parsed.note);
  };

  return (
    <div className="w-full min-h-screen max-w-md mx-auto bg-[#0B0E14] text-white flex flex-col relative px-4 pt-4 pb-28">
      {/* Header Top Bar */}
      <div className="sticky top-0 z-10 py-4 bg-[#0B0E14]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-xl bg-[#131823] border border-gray-800 hover:border-gray-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-gray-300" />
          </button>
          <h1 className="text-base font-bold">Transfer Antar Dompet</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 space-y-4 pb-12">
        {/* Kartu Tanggal Transaksi */}
        <button
          type="button"
          onClick={() => setShowDatePicker(true)}
          className="w-full p-4 rounded-2xl bg-[#131823] border border-[#1F2937] hover:border-gray-700 flex items-center justify-between active:scale-[0.99] transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6C5CE7]/10 border border-[#6C5CE7]/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-[#6C5CE7]" />
            </div>
            <div className="text-left">
              <p className="text-[10px] text-gray-400 font-medium">Tanggal Transaksi</p>
              <p className="text-sm font-semibold text-white mt-0.5">{formatDateDisplay(selectedDate)}</p>
            </div>
          </div>
          <div className="p-2 rounded-lg bg-[#0B0E14] border border-gray-800 text-gray-400">
            <Pencil className="w-3.5 h-3.5" />
          </div>
        </button>

        {/* Nominal Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              NOMINAL TRANSAKSI
            </label>
            <VoiceInputButton onResult={handleVoiceResult} />
          </div>
          <div className="p-4 rounded-2xl bg-[#131823] border border-[#1F2937] focus-within:border-[#6C5CE7] transition-colors">
            <p className="text-2xl font-bold text-[#EF4444] tracking-tight">{displayAmount}</p>
            <div className="mt-3 flex items-center gap-2 pt-2 border-t border-gray-800/60">
              <span className="text-xs font-semibold text-gray-500">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={amount}
                onChange={handleAmountChange}
                className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none font-medium"
                autoFocus
              />
            </div>
          </div>
        </div>

        {/* Dari Dompet Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Dari Dompet
            </label>
            <span className="text-[10px] text-gray-500">Pilih Dompet Asal</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {dompets.map((d) => {
              const Icon = getIcon(d.type);
              const isSelected = fromId === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setFromId(d.id);
                    if (toId === d.id) {
                      const other = dompets.find((x) => x.id !== d.id);
                      if (other) setToId(other.id);
                    }
                  }}
                  className={`relative p-3.5 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? "border-[#6C5CE7] bg-[#6C5CE7]/10 shadow-lg shadow-[#6C5CE7]/10"
                      : "border-gray-800 bg-[#131823] hover:border-gray-700"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${d.color}20` }}
                    >
                      <Icon className="w-4 h-4" style={{ color: d.color }} />
                    </div>
                    <span className="text-xs font-semibold text-white truncate">{d.name}</span>
                  </div>
                  <p className="text-[11px] text-gray-400 font-medium mt-2">
                    {formatCurrency(d.balance)}
                  </p>
                  {isSelected && (
                    <div className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#6C5CE7] flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Ke Dompet Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Ke Dompet
            </label>
            <span className="text-[10px] text-gray-500">Pilih Dompet Tujuan</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {availableToDompets.map((d) => {
              const Icon = getIcon(d.type);
              const isSelected = toId === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setToId(d.id)}
                  className={`relative p-3.5 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? "border-[#10B981] bg-[#10B981]/10 shadow-lg shadow-[#10B981]/10"
                      : "border-gray-800 bg-[#131823] hover:border-gray-700"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${d.color}20` }}
                    >
                      <Icon className="w-4 h-4" style={{ color: d.color }} />
                    </div>
                    <span className="text-xs font-semibold text-white truncate">{d.name}</span>
                  </div>
                  <p className="text-[11px] text-gray-400 font-medium mt-2">
                    {formatCurrency(d.balance)}
                  </p>
                  {isSelected && (
                    <div className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#10B981] flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Biaya Transfer Section */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            Biaya Transfer (opsional)
          </label>
          <div className="p-3.5 rounded-2xl bg-[#131823] border border-[#1F2937] flex items-center gap-2 focus-within:border-[#6C5CE7] transition-colors">
            <span className="text-xs font-semibold text-gray-500">Rp</span>
            <input
              type="number"
              placeholder="0"
              value={adminFee || ""}
              onChange={(e) => setAdminFee(Number(e.target.value) || 0)}
              className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none font-medium"
            />
          </div>
          <div className="flex gap-2">
            {[2500, 6500].map((fee) => (
              <button
                key={fee}
                type="button"
                onClick={() => setAdminFee(fee)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  adminFee === fee
                    ? "bg-[#6C5CE7]/20 border-[#6C5CE7] text-[#6C5CE7]"
                    : "bg-[#131823] border-gray-800 text-gray-400 hover:border-gray-700"
                }`}
              >
                Rp {fee.toLocaleString("id-ID")}
              </button>
            ))}
          </div>
        </div>

        {/* Catatan Section */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            Catatan (opsional)
          </label>
          <input
            type="text"
            placeholder="Tambahkan catatan transaksi..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full p-3.5 rounded-2xl bg-[#131823] border border-[#1F2937] text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#6C5CE7] transition-colors"
          />
        </div>

        {/* Tombol Simpan Transaksi */}
        <div className="fixed bottom-5 left-0 right-0 max-w-md mx-auto px-4 pb-3 pt-2 bg-[#0B0E14]/90 backdrop-blur-md z-20">
          {isInsufficientBalance && totalCost > 0 && (
            <div className="mb-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-center">
              <p className="text-[11px] text-red-400 font-medium">
                Saldo {selectedFromWallet?.name} tidak mencukupi. Butuh {formatCurrency(totalCost)}, tersedia {formatCurrency(selectedFromWallet?.balance || 0)}
              </p>
            </div>
          )}
          <button
            type="submit"
            disabled={!amount || Number(amount) <= 0 || fromId === toId || isSubmitting || isInsufficientBalance}
            className="w-full py-4 rounded-2xl bg-[#6C5CE7] hover:bg-[#5A4AD1] disabled:bg-gray-800 disabled:text-gray-500 text-sm font-bold text-white shadow-xl shadow-[#6C5CE7]/25 transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            {isSubmitting ? "Menyimpan Transfer..." : "Simpan Transaksi"}
          </button>
        </div>
      </form>

      {/* Date Picker Modal */}
      <DatePickerModal
        isOpen={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        onSelect={setSelectedDate}
        selectedDate={selectedDate}
      />
    </div>
  );
}
