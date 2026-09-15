"use client";

import React, { useState, useMemo } from "react";
import { 
  ArrowLeft, 
  Calendar, 
  Pencil, 
  Wallet,
  Check
} from "lucide-react";
import { DompetItem } from "@/components/dashboard/DompetSlider";

interface ModalTransferProps {
  isOpen: boolean;
  dompets: DompetItem[];
  onClose: () => void;
  onTransfer: (data: {
    fromWalletId: string;
    toWalletId: string;
    amount: number;
    adminFee: number;
    note: string;
    date: Date;
  }) => void;
}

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
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
            className="p-1 text-gray-400 hover:text-white"
          >
            ←
          </button>
          <span className="text-xs font-semibold text-white">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </span>
          <button
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
            className="p-1 text-gray-400 hover:text-white"
          >
            →
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
            <div key={d} className="text-[10px] text-gray-500 py-1">{d}</div>
          ))}
          {emptyDays.map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {days.map((day) => (
            <button
              key={day}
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

export function ModalTransfer({
  isOpen,
  dompets,
  onClose,
  onTransfer,
}: ModalTransferProps) {
  const [fromId, setFromId] = useState(dompets[0]?.id || "");
  const [toId, setToId] = useState(dompets[1]?.id || dompets[0]?.id || "");
  const [amount, setAmount] = useState("");
  const [adminFee, setAdminFee] = useState(0);
  const [note, setNote] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount) || 0;
    if (numAmount <= 0 || fromId === toId) return;
    onTransfer({
      fromWalletId: fromId,
      toWalletId: toId,
      amount: numAmount,
      adminFee,
      note,
      date: selectedDate,
    });
    setAmount("");
    setAdminFee(0);
    setNote("");
    setSelectedDate(new Date());
    onClose();
  };

  const availableToDompets = dompets.filter((d) => d.id !== fromId);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <div className="w-full max-w-md bg-[#0B0E14] rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 z-10 flex items-center gap-3 px-4 py-4 bg-[#0B0E14] border-b border-gray-800">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[#131823] border border-gray-800 text-gray-300 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-base font-bold text-white">Transfer Antar Dompet</h1>
          </div>

          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            <button
              type="button"
              onClick={() => setShowDatePicker(true)}
              className="w-full p-4 rounded-2xl bg-[#131823] border border-[#1F2937] flex items-center justify-between active:bg-gray-800/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#6C5CE7]/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-[#6C5CE7]" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] text-gray-400">Tanggal Transaksi</p>
                  <p className="text-sm font-semibold text-white">{formatDateDisplay(selectedDate)}</p>
                </div>
              </div>
              <Pencil className="w-4 h-4 text-gray-500" />
            </button>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                Nominal Transaksi
              </label>
              <div className="p-4 rounded-2xl bg-[#131823] border border-[#1F2937]">
                <p className="text-2xl font-bold text-[#EF4444]">{displayAmount}</p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-sm text-gray-400">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={amount}
                    onChange={handleAmountChange}
                    className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Dari Dompet</label>
                <span className="text-[10px] text-gray-400">Pilih Dompet</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {dompets.map((d) => (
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
                    className={`relative p-3 rounded-xl border text-left transition-all ${
                      fromId === d.id
                        ? "border-[#6C5CE7] bg-[#6C5CE7]/10"
                        : "border-gray-800 bg-[#131823] hover:border-gray-700"
                    }`}
                    style={{ borderLeftColor: fromId === d.id ? "#6C5CE7" : d.color, borderLeftWidth: "3px" }}
                  >
                    <div className="flex items-center gap-2">
                      <Wallet className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-xs font-medium text-white truncate">{d.name}</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(d.balance)}
                    </p>
                    {fromId === d.id && (
                      <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#6C5CE7] flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Ke Dompet</label>
                <span className="text-[10px] text-gray-400">Pilih Dompet</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {availableToDompets.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setToId(d.id)}
                    className={`relative p-3 rounded-xl border text-left transition-all ${
                      toId === d.id
                        ? "border-[#10B981] bg-[#10B981]/10"
                        : "border-gray-800 bg-[#131823] hover:border-gray-700"
                    }`}
                    style={{ borderLeftColor: toId === d.id ? "#10B981" : d.color, borderLeftWidth: "3px" }}
                  >
                    <div className="flex items-center gap-2">
                      <Wallet className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-xs font-medium text-white truncate">{d.name}</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(d.balance)}
                    </p>
                    {toId === d.id && (
                      <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#10B981] flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Biaya Transfer (opsional)</label>
              <div className="p-3 rounded-xl bg-[#131823] border border-[#1F2937] flex items-center gap-2">
                <span className="text-sm text-gray-400">Rp</span>
                <input
                  type="number"
                  placeholder="0"
                  value={adminFee || ""}
                  onChange={(e) => setAdminFee(Number(e.target.value) || 0)}
                  className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none"
                />
              </div>
              <div className="flex gap-2">
                {[2500, 6500].map((fee) => (
                  <button
                    key={fee}
                    type="button"
                    onClick={() => setAdminFee(fee)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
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

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Catatan (opsional)</label>
              <input
                type="text"
                placeholder="Tambahkan catatan..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#131823] border border-[#1F2937] text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#6C5CE7]"
              />
            </div>

            <button
              type="submit"
              disabled={!amount || Number(amount) <= 0 || fromId === toId}
              className="w-full py-3.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] disabled:bg-gray-800 disabled:text-gray-500 text-sm font-bold text-white shadow-lg shadow-[#6C5CE7]/20 transition-all flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              Simpan Transaksi
            </button>
          </form>
        </div>
      </div>

      <DatePickerModal
        isOpen={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        onSelect={setSelectedDate}
        selectedDate={selectedDate}
      />
    </>
  );
}
