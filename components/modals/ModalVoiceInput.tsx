"use client";

import React, { useState } from "react";
import { Mic, CheckCircle2, Sparkles } from "lucide-react";
import { parseVoiceText, ParsedTransaction } from "@/lib/aiParser";
import { ModalShell } from "./ModalShell";

interface ModalVoiceInputProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveTransaction: (tx: ParsedTransaction) => void;
}

export function ModalVoiceInput({ isOpen, onClose, onSaveTransaction }: ModalVoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [parsedResult, setParsedResult] = useState<ParsedTransaction | null>(null);

  const handleToggleRecord = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    setTimeout(() => {
      const sample = "Jual nasi bungkus 15 ribu pakai kas tunai";
      setTranscript(sample);
      setParsedResult(parseVoiceText(sample));
      setIsListening(false);
    }, 1500);
  };

  const handleSave = () => {
    if (parsedResult) {
      onSaveTransaction(parsedResult);
      setTranscript("");
      setParsedResult(null);
      onClose();
    }
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose}>
      <div className="p-6 space-y-4 text-white">
        <div className="flex items-center gap-2 pr-8">
          <Sparkles className="w-4 h-4 text-[#6C5CE7]" />
          <h2 className="text-sm font-bold">Catat Suara AI</h2>
        </div>

        <div className="flex flex-col items-center justify-center py-4 space-y-3">
          <button
            onClick={handleToggleRecord}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
              isListening
                ? "bg-red-500 animate-pulse ring-8 ring-red-500/20"
                : "bg-[#6C5CE7] hover:bg-[#5A4AD1] shadow-xl shadow-[#6C5CE7]/30"
            }`}
          >
            <Mic className="w-8 h-8 text-white" />
          </button>
          <p className="text-xs font-semibold text-gray-300">
            {isListening ? "Mendengarkan..." : "Tekan mikrofon untuk berbicara"}
          </p>
        </div>

        {!transcript && (
          <div className="p-3 rounded-xl bg-[#0B0E14] border border-gray-800 text-[11px] text-gray-400 space-y-1">
            <p className="font-semibold text-gray-300">Contoh ucapan:</p>
            <p className="italic">&quot;Jual nasi bungkus 15 ribu pakai kas tunai&quot;</p>
          </div>
        )}

        {parsedResult && (
          <div className="p-3.5 rounded-xl bg-[#0B0E14] border border-[#6C5CE7]/40 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-[#6C5CE7] font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>AI Terdeteksi:</span>
            </div>
            <p className="text-gray-300 italic">&quot;{transcript}&quot;</p>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-800 text-[11px]">
              <div>Tipe: <span className="font-bold text-[#10B981]">{parsedResult.type}</span></div>
              <div>Nominal: <span className="font-bold text-white">Rp {parsedResult.amount.toLocaleString("id-ID")}</span></div>
            </div>
            <button
              onClick={handleSave}
              className="w-full py-2 mt-2 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] text-xs font-semibold text-white transition-colors"
            >
              Simpan Transaksi
            </button>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
