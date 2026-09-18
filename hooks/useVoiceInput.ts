"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export type VoiceTransactionType = "income" | "expense" | "transfer";

export interface ParsedVoiceCommand {
  type: VoiceTransactionType;
  amount: number;
  note: string;
  transcript: string;
}

/* ─────────────────────────────────────────────────────────────
 * Minimal Web Speech API typings
 * (`SpeechRecognition` is not part of TypeScript's lib.dom)
 * ────────────────────────────────────────────────────────────── */
interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionResultLike {
  readonly length: number;
  readonly isFinal: boolean;
  readonly [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  readonly length: number;
  readonly [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
  readonly message: string;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
}

interface SpeechRecognitionConstructorLike {
  new (): SpeechRecognitionLike;
}

function getRecognitionCtor(): SpeechRecognitionConstructorLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructorLike;
    webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/* SSR-safe feature detection (no setState inside effects) */
const subscribeNoop = () => () => {};
const getSupportedSnapshot = () => getRecognitionCtor() !== null;
const getSupportedServerSnapshot = () => false;

/* ──────────────────────────────────────────────────────────────
 * Nominal parsing (digits + Indonesian numeral words)
 * ────────────────────────────────────────────────────────────── */
const UNITS: Record<string, number> = {
  nol: 0,
  satu: 1,
  se: 1,
  dua: 2,
  tiga: 3,
  empat: 4,
  lima: 5,
  enam: 6,
  tujuh: 7,
  delapan: 8,
  sembilan: 9,
};

const NUMERIC_TOKENS = new Set<string>([
  ...Object.keys(UNITS),
  "belas",
  "puluh",
  "ratus",
  "seratus",
  "ribu",
  "seribu",
  "juta",
  "sejuta",
  "sepuluh",
  "sebelas",
]);

const NUMERIC_START = new Set<string>([
  ...Object.keys(UNITS),
  "sepuluh",
  "sebelas",
  "seratus",
  "seribu",
  "sejuta",
]);

const WORD_NUMBER_SEQUENCE =
  "(nol|satu|se|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|ratus|seratus|ribu|seribu|juta|sejuta)(\\s+(nol|satu|se|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|ratus|seratus|ribu|seribu|juta|sejuta))*";

function wordTokensToNumber(tokens: string[]): number {
  let total = 0;
  let current = 0;
  let matched = false;

  for (const token of tokens) {
    if (UNITS[token] !== undefined) {
      current += UNITS[token];
      matched = true;
    } else if (token === "belas") {
      current += 10;
      matched = true;
    } else if (token === "puluh") {
      current = (current || 1) * 10;
      matched = true;
    } else if (token === "ratus") {
      current = (current || 1) * 100;
      matched = true;
    } else if (token === "seratus") {
      current += 100;
      matched = true;
    } else if (token === "seribu" || token === "ribu") {
      total += (current || 1) * 1000;
      current = 0;
      matched = true;
    } else if (token === "sejuta" || token === "juta") {
      total += (current || 1) * 1000000;
      current = 0;
      matched = true;
    } else if (token === "sepuluh") {
      current += 10;
      matched = true;
    } else if (token === "sebelas") {
      current += 11;
      matched = true;
    } else {
      break;
    }
  }

  return matched ? total + current : 0;
}

function parseWordAmount(text: string): number {
  const tokens = text.split(/[^a-z]+/).filter(Boolean);

  for (let i = 0; i < tokens.length; i++) {
    if (!NUMERIC_START.has(tokens[i])) continue;

    const run: string[] = [];
    let j = i;
    while (j < tokens.length && NUMERIC_TOKENS.has(tokens[j])) {
      run.push(tokens[j]);
      j++;
    }

    const value = wordTokensToNumber(run);
    if (value > 0) return value;

    i = j - 1;
  }

  return 0;
}

export function parseAmount(text: string): number {
  const lower = text
    .toLowerCase()
    .replace(/rp\.?\s*/g, " ")
    .replace(/rupiah/g, " ");

  // "15 ribu", "15rb", "1.5 juta", "2jt", "15k"
  const unitMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(juta|jt|ribu|rib|rb|k)(?![a-z])/);
  if (unitMatch) {
    const num = parseFloat(unitMatch[1].replace(",", "."));
    const isMillion = /juta|jt/.test(unitMatch[2]);
    const value = Math.round(num * (isMillion ? 1000000 : 1000));
    if (!isNaN(value)) return value;
  }

  // Words: "lima belas ribu", "dua juta lima ratus ribu"
  const wordValue = parseWordAmount(lower);
  if (wordValue > 0) return wordValue;

  // Grouped digits: "15.000" / "1,500,000"
  const grouped = lower.match(/\d{1,3}(?:[.,]\d{3})+/);
  if (grouped) {
    const value = parseInt(grouped[0].replace(/[.,]/g, ""), 10);
    if (!isNaN(value)) return value;
  }

  // Plain digits: "15000"
  const plain = lower.match(/\d+/);
  if (plain) {
    const value = parseInt(plain[0], 10);
    if (!isNaN(value)) return value;
  }

  return 0;
}
/* ──────────────────────────────────────────────────────────────
 * Type detection
 * ────────────────────────────────────────────────────────────── */
const TRANSFER_KEYWORDS = /\b(transfer|kirim|pindah|pindahkan|top\s?up|topup)\b/;
const INCOME_KEYWORDS = /\b(jual|terjual|jualan|terima|menerima|gaji|dapat|dapet|dapatkan|pemasukan|masuk|bonus|untung|laba|pendapatan|omzet|setor|setoran|komisi|dividen|bunga)\b/;
const EXPENSE_KEYWORDS = /\b(beli|membeli|bayar|membayar|belanja|keluar|pengeluaran|habis|biaya|isi|kulakan|sewa|tagihan|langganan)\b/;

export function detectVoiceType(text: string): VoiceTransactionType {
  const lower = text.toLowerCase();

  if (TRANSFER_KEYWORDS.test(lower)) return "transfer";
  if (INCOME_KEYWORDS.test(lower)) return "income";
  if (EXPENSE_KEYWORDS.test(lower)) return "expense";

  return "expense";
}

/* ─────────────────────────────────────────────────────────────
 * Note extraction ("sisanya" menjadi catatan)
 * ────────────────────────────────────────────────────────────── */
const FILLER_WORDS =
  /\b(catat|catet|catatkan|input|inputkan|tambah|tambahkan|buat|bikin|transaksi|pakai|pake|menggunakan|sebesar|senilai|sejumlah|nominal(nya)?|uang|rp|rupiah|ya|nih|dong|untuk|di|ke|dari)\b/g;

export function extractNote(text: string): string {
  const cleaned = text
    .replace(/\d{1,3}(?:[.,]\d{3})+(?:\s*(juta|jt|ribu|rb|k))?/gi, " ")
    .replace(/\d+(?:[.,]\d+)?\s*(juta|jt|ribu|rib|rb|k)?/gi, " ")
    .replace(new RegExp(WORD_NUMBER_SEQUENCE, "gi"), " ")
    .replace(FILLER_WORDS, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

  return cleaned;
}

export function parseVoiceCommand(text: string): ParsedVoiceCommand {
  const transcript = text.trim();
  const amount = parseAmount(transcript);
  const type = detectVoiceType(transcript);

  return {
    type,
    amount,
    // Sesuai spesifikasi: seluruh teks ucapan disimpan sebagai catatan transaksi
    note: transcript,
    transcript,
  };
}

/* ──────────────────────────────────────────────────────────────
 * Hook
 * ────────────────────────────────────────────────────────────── */
export interface UseVoiceInputOptions {
  lang?: string;
  onResult?: (parsed: ParsedVoiceCommand) => void;
}

export interface UseVoiceInputReturn {
  isSupported: boolean;
  isListening: boolean;
  transcript: string;
  error: string | null;
  start: () => void;
  stop: () => void;
  toggle: () => void;
  clearError: () => void;
}

const UNSUPPORTED_MESSAGE =
  "Browser tidak mendukung pengenalan suara. Gunakan Chrome/Edge terbaru.";

function mapSpeechError(code: string): string | null {
  switch (code) {
    case "aborted":
      return null;
    case "not-allowed":
    case "service-not-allowed":
      return "Akses mikrofon ditolak. Aktifkan izin mikrofon di pengaturan browser.";
    case "audio-capture":
      return "Mikrofon tidak ditemukan. Periksa perangkat input suara Anda.";
    case "no-speech":
      return "Tidak ada suara terdeteksi. Coba bicara lebih dekat ke mikrofon.";
    case "network":
      return "Koneksi bermasalah saat mengenali suara. Periksa jaringan Anda.";
    default:
      return "Gagal mengenali suara (" + code + "). Coba lagi.";
  }
}

export function useVoiceInput(options: UseVoiceInputOptions = {}): UseVoiceInputReturn {
  const { lang = "id-ID", onResult } = options;

  const isSupported = useSyncExternalStore(
    subscribeNoop,
    getSupportedSnapshot,
    getSupportedServerSnapshot
  );
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const onResultRef = useRef<((parsed: ParsedVoiceCommand) => void) | undefined>(onResult);
  const langRef = useRef(lang);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const handleResult = useCallback((event: SpeechRecognitionEventLike) => {
    let finalText = "";
    let interimText = "";

    for (let i = 0; i < event.results.length; i++) {
      const result = event.results[i];
      const alternative = result[0];
      if (!alternative) continue;
      if (result.isFinal) finalText += alternative.transcript;
      else interimText += alternative.transcript;
    }

    const combined = (finalText || interimText).trim();
    if (combined) setTranscript(combined);

    if (finalText.trim()) {
      const parsed = parseVoiceCommand(finalText.trim());
      setTranscript(parsed.transcript);
      onResultRef.current?.(parsed);
      recognitionRef.current?.stop();
    }
  }, []);

  const handleError = useCallback((event: SpeechRecognitionErrorEventLike) => {
    const message = mapSpeechError(event.error);
    if (message) setError(message);
    setIsListening(false);
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const start = useCallback(async () => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setError(UNSUPPORTED_MESSAGE);
      return;
    }

    // Minta izin mikrofon secara eksplisit sebelum mulai mengenali suara
    try {
      if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      }
    } catch {
      setError("Izin akses mikrofon ditolak/diblokir oleh browser.");
      return;
    }

    // Stop any previous session before starting a fresh instance
    recognitionRef.current?.abort();

    const recognition = new Ctor();

    recognition.lang = langRef.current;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setError(null);
      setIsListening(true);
    };
    recognition.onresult = handleResult;
    recognition.onerror = handleError;
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
      setIsListening(true);
    } catch {
      // recognition already running — ignore
    }
  }, [handleError, handleResult]);

  const toggle = useCallback(() => {
    if (isListening) stop();
    else start();
  }, [isListening, start, stop]);

  const clearError = useCallback(() => setError(null), []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  return {
    isSupported,
    isListening,
    transcript,
    error,
    start,
    stop,
    toggle,
    clearError,
  };
}
