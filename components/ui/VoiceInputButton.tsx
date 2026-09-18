"use client";

import React from "react";
import { Mic } from "lucide-react";
import { useVoiceInput, type ParsedVoiceCommand } from "@/hooks/useVoiceInput";

interface VoiceInputButtonProps {
  onResult: (parsed: ParsedVoiceCommand) => void;
  className?: string;
}

export function VoiceInputButton({ onResult, className }: VoiceInputButtonProps) {
  const { isListening, error, toggle, clearError } = useVoiceInput({ onResult });

  return (
    <>
      <div className={`flex items-center gap-2 ${className ?? ""}`}>
        {isListening && (
          <span className="text-[10px] font-semibold text-[#EF4444] animate-pulse">
            Mendengarkan...
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            clearError();
            toggle();
          }}
          title={isListening ? "Berhenti mendengarkan" : "Catat dengan suara"}
          aria-label={isListening ? "Berhenti mendengarkan" : "Catat dengan suara"}
          className={`p-2 rounded-full border transition-all ${
            isListening
              ? "bg-[#EF4444] border-[#EF4444] text-white animate-pulse ring-4 ring-[#EF4444]/20"
              : "bg-[#6C5CE7]/15 border-[#6C5CE7]/40 text-[#6C5CE7] hover:bg-[#6C5CE7]/25"
          }`}
        >
          <Mic className="w-3.5 h-3.5" />
        </button>
      </div>

      {error && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[300] px-3 py-2 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 text-[11px] text-[#EF4444] text-center max-w-[280px]">
          {error}
        </div>
      )}
    </>
  );
}

export default VoiceInputButton;