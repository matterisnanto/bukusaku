"use client";

import React, { useState } from "react";
import { X, Camera, Upload, CheckCircle2, ScanLine } from "lucide-react";
import { parseReceiptImage, ParsedTransaction } from "@/lib/aiParser";

interface ModalScanNotaProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveTransaction: (tx: ParsedTransaction) => void;
}

export function ModalScanNota({ isOpen, onClose, onSaveTransaction }: ModalScanNotaProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedResult, setScannedResult] = useState<ParsedTransaction | null>(null);

  if (!isOpen) return null;

  const handleSimulateScan = (name: string) => {
    setIsScanning(true);
    setTimeout(() => {
      setScannedResult(parseReceiptImage(name));
      setIsScanning(false);
    }, 1500);
  };

  const handleSave = () => {
    if (scannedResult) {
      onSaveTransaction(scannedResult);
      setScannedResult(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#131823] border border-gray-800 p-5 space-y-4 shadow-2xl text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ScanLine className="w-4 h-4 text-[#10B981]" />
            <h2 className="text-sm font-bold">Scan Nota Belanja (OCR)</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 py-2">
          <button
            onClick={() => handleSimulateScan("Foto_Struk_Kamera.jpg")}
            className="flex flex-col items-center justify-center p-4 rounded-xl bg-[#0B0E14] border border-gray-800 hover:border-[#10B981] transition-all"
          >
            <Camera className="w-6 h-6 text-[#10B981] mb-2" />
            <span className="text-xs font-semibold">Buka Kamera</span>
          </button>

          <button
            onClick={() => handleSimulateScan("Upload_Struk.png")}
            className="flex flex-col items-center justify-center p-4 rounded-xl bg-[#0B0E14] border border-gray-800 hover:border-[#10B981] transition-all"
          >
            <Upload className="w-6 h-6 text-sky-400 mb-2" />
            <span className="text-xs font-semibold">Unggah File</span>
          </button>
        </div>

        {isScanning && (
          <div className="p-4 rounded-xl bg-[#0B0E14] border border-gray-800 text-center space-y-2">
            <div className="w-6 h-6 border-2 border-[#10B981] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-gray-400">Sedang memproses OCR Vision AI...</p>
          </div>
        )}

        {scannedResult && !isScanning && (
          <div className="p-3.5 rounded-xl bg-[#0B0E14] border border-[#10B981]/40 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-[#10B981] font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>OCR Berhasil Membaca Nota</span>
            </div>
            <div className="space-y-1 text-gray-300 text-[11px]">
              <p>Keterangan: <span className="text-white font-medium">{scannedResult.note}</span></p>
              <p>Total Belanja: <span className="text-[#EF4444] font-bold">Rp {scannedResult.amount.toLocaleString("id-ID")}</span></p>
            </div>
            <button
              onClick={handleSave}
              className="w-full py-2 mt-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-xs font-semibold text-white transition-colors"
            >
              Simpan Transaksi Struk
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
