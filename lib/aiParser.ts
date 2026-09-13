export interface ParsedTransaction {
  type: "income" | "expense";
  amount: number;
  category: string;
  note: string;
  walletName?: string;
}

export function parseVoiceText(text: string): ParsedTransaction {
  const lower = text.toLowerCase();
  
  // Detect type
  const isIncome = lower.includes("jual") || lower.includes("terima") || lower.includes("gaji") || lower.includes("dapat") || lower.includes("pemasukan");
  const type: "income" | "expense" = isIncome ? "income" : "expense";

  // Extract amount numbers
  let amount = 0;
  const thousandMatch = lower.match(/(\d+)\s*(ribu|rb|k)/);
  const millionMatch = lower.match(/(\d+)\s*(juta|jt)/);
  const rawNumberMatch = lower.match(/(\d[\d.]*)/);

  if (thousandMatch) {
    amount = parseInt(thousandMatch[1], 10) * 1000;
  } else if (millionMatch) {
    amount = parseInt(millionMatch[1], 10) * 1000000;
  } else if (rawNumberMatch) {
    amount = parseInt(rawNumberMatch[1].replace(/\./g, ""), 10);
  }

  // Detect category
  let category = "Umum";
  if (lower.includes("nasi") || lower.includes("makan") || lower.includes("kopi") || lower.includes("resto")) {
    category = "Makanan & Minuman";
  } else if (lower.includes("bensin") || lower.includes("parkir") || lower.includes("ojek") || lower.includes("grab")) {
    category = "Transportasi";
  } else if (lower.includes("listrik") || lower.includes("air") || lower.includes("pulsa") || lower.includes("wifi")) {
    category = "Tagihan";
  } else if (lower.includes("baju") || lower.includes("belanja") || lower.includes("indomaret") || lower.includes("alfamart")) {
    category = "Belanja";
  } else if (isIncome) {
    category = "Penjualan / Penghasilan";
  }

  return {
    type,
    amount: amount || 15000,
    category,
    note: text || "Catatan Suara AI",
    walletName: lower.includes("bca") ? "BCA Utama" : lower.includes("gopay") ? "GoPay / OVO" : "Kas Tunai",
  };
}

export function parseReceiptImage(fileName: string): ParsedTransaction {
  return {
    type: "expense",
    amount: 85000,
    category: "Belanja Supermarket",
    note: `Scan Struk: ${fileName || "Nota Belanja"}`,
    walletName: "Kas Tunai",
  };
}
