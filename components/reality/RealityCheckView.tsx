"use client";
import React, { useState } from "react";
import { BarChart3, Wallet, Repeat, Clock4, TrendingUp, Hourglass, Smartphone, Moon, CalendarHeart, Coffee, Cigarette, Split, X } from "lucide-react";

type CalcType = "pemborosan-uang" | "jebakan-langganan" | "realita-gaji" | "bunga-majemuk" | "pemborosan-waktu" | "realita-layar" | "hutang-tidur" | "realita-usia" | "kebiasaan-minuman" | "biaya-rokok" | "split-bill";
interface IconConfig { bg: string; node: React.ReactNode; }
interface CalcCardProps { type: CalcType; icon: IconConfig; title: string; desc: string; onOpen: (t: CalcType) => void; }
const cardBase = "bg-[#131823] border border-gray-800 rounded-2xl p-4 flex flex-col justify-between gap-3 cursor-pointer hover:border-[#6C5CE7] active:scale-[0.98] transition-all";

function CalcCard({ type, icon, title, desc, onOpen }: CalcCardProps) {
  return (
    <button onClick={() => onOpen(type)} className={cardBase + " text-left h-full"}>
      <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-800/50">{icon.node}</div>
      <div>
        <p className="text-xs font-bold text-white">{title}</p>
        <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">{desc}</p>
      </div>
    </button>
  );
}

function fmt(v: number) { return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v); }
function ModalShell({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn" onClick={onClose}>
      <div className="relative w-full max-w-sm bg-[#131823] border border-gray-800/90 rounded-3xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto flex flex-col gap-4 my-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">{title}</h3>
            {subtitle && <p className="text-xs text-gray-400 mt-1 leading-relaxed">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-800/60 flex items-center justify-center text-gray-400 hover:text-white active:scale-95 transition-all"><X className="w-4 h-4" /></button>
        </div>
        {children}
        <button onClick={onClose} className="w-full bg-[#6C5CE7] hover:bg-[#5B4BC4] text-white font-medium py-3 rounded-xl transition-all active:scale-[0.98] text-sm">Tutup</button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, prefix, suffix }: { label: string; value: number; onChange: (v: number) => void; prefix?: string; suffix?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</label>
      <div className="flex items-center gap-2 p-3 rounded-xl bg-[#131823] border border-gray-800 focus-within:border-[#6C5CE7] transition-colors">
        {prefix && <span className="text-xs font-semibold text-gray-500">{prefix}</span>}
        <input type="number" value={value || ""} onChange={(e) => onChange(Number(e.target.value) || 0)} className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none font-medium" />
        {suffix && <span className="text-xs font-semibold text-gray-500">{suffix}</span>}
      </div>
    </div>
  );
}

function ResultBox({ children }: { children: React.ReactNode }) { return <div className="p-4 rounded-2xl bg-[#0B0E14] border border-[#6C5CE7]/30 text-center space-y-1">{children}</div>; }

export function RealityCheckView() {
  const [openCalc, setOpenCalc] = useState<CalcType | null>(null);
  const [jajanHarian, setJajanHarian] = useState(30000);
  const [langganan, setLangganan] = useState(50000);
  const [gajiBulanan, setGajiBulanan] = useState(6000000);
  const [jamKerjaHari, setJamKerjaHari] = useState(8);
  const [investAwal, setInvestAwal] = useState(1000000);
  const [investBulanan, setInvestBulanan] = useState(500000);
  const [investTahun, setInvestTahun] = useState(10);
  const [investBunga, setInvestBunga] = useState(10);
  const [jamHilang, setJamHilang] = useState(2);
  const [screenTime, setScreenTime] = useState(6);
  const [defisitTidur, setDefisitTidur] = useState(2);
  const [usiaSekarang, setUsiaSekarang] = useState(25);
  const [hargaKopi, setHargaKopi] = useState(25000);
  const [kopiPerHari, setKopiPerHari] = useState(1);
  const [rokokPerHari, setRokokPerHari] = useState(1);
  const [hargaBungkus, setHargaBungkus] = useState(30000);
  const [totalBill, setTotalBill] = useState(250000);
  const [orang, setOrang] = useState(4);

  const jajan1Tahun = jajanHarian * 365;
  const jajan5Tahun = jajan1Tahun * 5;
  const langgananTahunan = langganan * 12;
  const langganan5Tahun = langgananTahunan * 5;
  const gajiPerJam = gajiBulanan > 0 ? Math.round(gajiBulanan / (22 * jamKerjaHari)) : 0;
  const gajiPerDetik = gajiPerJam / 3600;
  const r = investBunga / 100;
  const totalInvest = investAwal + investBulanan * 12 * investTahun;
  const compoundResult = r > 0 ? investAwal * Math.pow(1 + r, investTahun) + (investBulanan * 12) * ((Math.pow(1 + r, investTahun) - 1) / r) - (investBulanan * 12) : 0;
  const totalAkhir = totalInvest + compoundResult;
  const hariTahun = ((jamHilang * 365) / 24).toFixed(1);
  const tahun10Val = ((jamHilang * 3650) / 24).toFixed(1);
  const tahunHabis = ((screenTime / 24) * 70).toFixed(1);
  const jamSetahun = defisitTidur * 365;
  const hariSetahun = (jamSetahun / 24).toFixed(1);
  const persenTerpakai = ((usiaSekarang / 80) * 100).toFixed(1);
  const sisaHari = (80 - usiaSekarang) * 365;
  const kopiTahunan = hargaKopi * kopiPerHari * 365;
  const rokokTahunan = (hargaBungkus / 12) * rokokPerHari * 365;
  const hariHilangRokok = ((rokokPerHari * 11 * 365) / 60 / 24).toFixed(1);
  const perOrang = orang > 0 ? Math.round(totalBill / orang) : 0;
  const handleOpen = (t: CalcType) => setOpenCalc(t);
  const handleClose = () => setOpenCalc(null);
  return (
    <div className="w-full min-h-screen max-w-md mx-auto bg-[#0B0E14] text-white flex flex-col relative px-4 pt-4 pb-28">
      <div className="space-y-4">
        <div><h1 className="text-xl font-bold text-white">Reality Check 🔥</h1><p className="text-xs text-gray-400 mb-4">Jujur tanpa filter soal keuanganmu</p></div>
        {/* <div><p className="text-xs text-gray-400 mb-2">Berdasarkan data pengeluaranmu bulan ini</p>
          <div className="bg-[#131823] border border-gray-800 rounded-2xl p-4 shadow-md space-y-3">
            <div className="flex items-start gap-3"><div className="w-10 h-10 rounded-full bg-[#6C5CE7]/20 flex items-center justify-center flex-shrink-0"><BarChart3 className="w-5 h-5 text-[#6C5CE7]" /></div><p className="text-xs text-gray-200 leading-relaxed pt-0.5">Dompetmu aman sejauh ini! Tapi yakin nggak ada kategori pengeluaran yang mau kamu tes ombak? 😈</p></div>
            <button className="w-full py-2.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5A4AD1] text-xs font-bold text-white active:scale-95 transition-all flex items-center justify-center gap-2">🔍 Pilih Kategoriku Sendiri</button>
          </div>
        </div> */}
        <div>
          {/* <p className="text-xs text-gray-400 mb-3">Mainkan, hitung, dan share ke temanmu</p> */}
          <div className="space-y-3"><h3 className="text-xs font-bold text-white">💸 Keuangan</h3><div className="grid grid-cols-2 gap-3">
            <CalcCard type="pemborosan-uang" onOpen={handleOpen} title="Pemborosan Uang" desc="Pengeluaran harian → kerugian tahunan" icon={{ bg: "bg-[#EF4444]/15", node: <Wallet className="w-4 h-4 text-[#EF4444]" /> }} />
            <CalcCard type="jebakan-langganan" onOpen={handleOpen} title="Jebakan Langganan" desc="Langganan bulanan → total tahunan" icon={{ bg: "bg-[#F59E0B]/15", node: <Repeat className="w-4 h-4 text-[#F59E0B]" /> }} />
            <CalcCard type="realita-gaji" onOpen={handleOpen} title="Realita Gaji" desc="Gaji dipecah sampai per detik" icon={{ bg: "bg-[#6C5CE7]/15", node: <Clock4 className="w-4 h-4 text-[#6C5CE7]" /> }} />
            <CalcCard type="bunga-majemuk" onOpen={handleOpen} title="Bunga Majemuk" desc="Mulai investasi lebih awal → pensiun kaya" icon={{ bg: "bg-[#10B981]/15", node: <TrendingUp className="w-4 h-4 text-[#10B981]" /> }} />
          </div></div>
          <div className="space-y-3 mt-6"><h3 className="text-xs font-bold text-white">⏳ Waktu & Hidup</h3><div className="grid grid-cols-2 gap-3">
            <CalcCard type="pemborosan-waktu" onOpen={handleOpen} title="Pemborosan Waktu" desc="Jam/hari → hari/tahun terbuang" icon={{ bg: "bg-[#3B82F6]/15", node: <Hourglass className="w-4 h-4 text-[#3B82F6]" /> }} />
            <CalcCard type="realita-layar" onOpen={handleOpen} title="Realita Layar" desc="Bulan hidupmu di depan layar" icon={{ bg: "bg-[#06B6D4]/15", node: <Smartphone className="w-4 h-4 text-[#06B6D4]" /> }} />
            <CalcCard type="hutang-tidur" onOpen={handleOpen} title="Hutang Tidur" desc="Defisit tidur → kerugian tahunan" icon={{ bg: "bg-[#8B5CF6]/15", node: <Moon className="w-4 h-4 text-[#8B5CF6]" /> }} />
            <CalcCard type="realita-usia" onOpen={handleOpen} title="Realita Usia" desc="Berapa persen hidupmu sudah terpakai?" icon={{ bg: "bg-[#EC4899]/15", node: <CalendarHeart className="w-4 h-4 text-[#EC4899]" /> }} />
          </div></div>
          <div className="space-y-3 mt-6"><h3 className="text-xs font-bold text-white">🧠 Kebiasaan</h3><div className="grid grid-cols-2 gap-3">
            <CalcCard type="kebiasaan-minuman" onOpen={handleOpen} title="Kebiasaan Minuman" desc="Kopi & minuman vs tabungan" icon={{ bg: "bg-[#92400E]/20", node: <Coffee className="w-4 h-4 text-[#F59E0B]" /> }} />
            <CalcCard type="biaya-rokok" onOpen={handleOpen} title="Biaya Rokok" desc="Bungkus/hari → uang + umur hilang" icon={{ bg: "bg-[#EF4444]/15", node: <Cigarette className="w-4 h-4 text-[#EF4444]" /> }} />
            <CalcCard type="split-bill" onOpen={handleOpen} title="Split Bill" desc="Bagi tagihan, no drama" icon={{ bg: "bg-[#10B981]/15", node: <Split className="w-4 h-4 text-[#10B981]" /> }} />
            <div className="invisible" />
          </div></div>
        </div>
      </div>

      {openCalc === "pemborosan-uang" && (<ModalShell title="Pemborosan Uang" subtitle="Pengeluaran harian → kerugian tahunan" onClose={handleClose}><Field label="Pengeluaran Harian" value={jajanHarian} onChange={setJajanHarian} prefix="Rp" /><ResultBox><p className="text-[11px] text-gray-300">Kerugian 1 Tahun</p><p className="text-xl font-black text-[#EF4444]">{fmt(jajan1Tahun)}</p><p className="text-[11px] text-gray-400 mt-2">Kerugian 5 Tahun</p><p className="text-base font-bold text-[#EF4444]">{fmt(jajan5Tahun)}</p></ResultBox></ModalShell>)}
      {openCalc === "jebakan-langganan" && (<ModalShell title="Jebakan Langganan" subtitle="Langganan bulanan → total tahunan" onClose={handleClose}><Field label="Biaya Langganan Bulanan" value={langganan} onChange={setLangganan} prefix="Rp" /><ResultBox><p className="text-[11px] text-gray-300">Total 1 Tahun</p><p className="text-xl font-black text-[#F59E0B]">{fmt(langgananTahunan)}</p><p className="text-[11px] text-gray-400 mt-2">Total 5 Tahun</p><p className="text-base font-bold text-[#F59E0B]">{fmt(langganan5Tahun)}</p></ResultBox></ModalShell>)}
      {openCalc === "realita-gaji" && (<ModalShell title="Realita Gaji" subtitle="Gaji dipecah sampai per detik" onClose={handleClose}><Field label="Gaji Bulanan" value={gajiBulanan} onChange={setGajiBulanan} prefix="Rp" /><Field label="Jam Kerja per Hari" value={jamKerjaHari} onChange={setJamKerjaHari} suffix="jam" /><div className="grid grid-cols-2 gap-2"><ResultBox><p className="text-[11px] text-gray-300">Per Jam</p><p className="text-lg font-black text-[#6C5CE7]">{fmt(gajiPerJam)}</p></ResultBox><ResultBox><p className="text-[11px] text-gray-300">Per Detik</p><p className="text-lg font-black text-[#6C5CE7]">Rp {gajiPerDetik.toFixed(0)}</p></ResultBox></div></ModalShell>)}
      {openCalc === "bunga-majemuk" && (<ModalShell title="Bunga Majemuk" subtitle="Mulai investasi lebih awal → pensiun kaya" onClose={handleClose}><Field label="Modal Awal" value={investAwal} onChange={setInvestAwal} prefix="Rp" /><Field label="Investasi Bulanan" value={investBulanan} onChange={setInvestBulanan} prefix="Rp" /><div className="grid grid-cols-2 gap-2"><Field label="Jangka (tahun)" value={investTahun} onChange={setInvestTahun} suffix="th" /><Field label="Bunga (%/tahun)" value={investBunga} onChange={setInvestBunga} suffix="%" /></div><ResultBox><p className="text-[11px] text-gray-300">Total Modal</p><p className="text-sm font-bold text-gray-400">{fmt(totalInvest)}</p><p className="text-[11px] text-gray-300 mt-2">Hasil di Tahun {investTahun}</p><p className="text-xl font-black text-[#10B981]">{fmt(totalAkhir)}</p><p className="text-[11px] text-[#10B981] mt-1">+{fmt(compoundResult)} untung</p></ResultBox></ModalShell>)}
      {openCalc === "pemborosan-waktu" && (<ModalShell title="Pemborosan Waktu" subtitle="Jam/hari → hari/tahun terbuang" onClose={handleClose}><Field label="Jam Terbuang per Hari" value={jamHilang} onChange={setJamHilang} suffix="jam" /><div className="grid grid-cols-2 gap-2"><ResultBox><p className="text-[11px] text-gray-300">1 Tahun</p><p className="text-xl font-black text-[#3B82F6]">{hariTahun} hari</p></ResultBox><ResultBox><p className="text-[11px] text-gray-300">10 Tahun</p><p className="text-xl font-black text-[#3B82F6]">{tahun10Val} hari</p></ResultBox></div></ModalShell>)}
      {openCalc === "realita-layar" && (<ModalShell title="Realita Layar" subtitle="Bulan hidupmu di depan layar" onClose={handleClose}><Field label="Screen Time per Hari" value={screenTime} onChange={setScreenTime} suffix="jam" /><ResultBox><p className="text-[11px] text-gray-300">Estimasi umur habis di layar ponsel</p><p className="text-2xl font-black text-rose-400">{tahunHabis} Tahun</p></ResultBox></ModalShell>)}

      {openCalc === "hutang-tidur" && (<ModalShell title="Hutang Tidur" subtitle="Defisit tidur → kerugian tahunan" onClose={handleClose}><Field label="Defisit Tidur per Malam" value={defisitTidur} onChange={setDefisitTidur} suffix="jam" /><ResultBox><p className="text-[11px] text-gray-300">Total Hutang Tidur 1 Tahun</p><p className="text-xl font-black text-[#8B5CF6]">{jamSetahun.toLocaleString("id-ID")} jam</p><p className="text-sm font-bold text-[#8B5CF6] mt-1">≈ {hariSetahun} hari penuh tanpa tidur</p></ResultBox></ModalShell>)}
      {openCalc === "realita-usia" && (<ModalShell title="Realita Usia" subtitle="Berapa persen hidupmu sudah terpakai?" onClose={handleClose}><Field label="Usia Sekarang" value={usiaSekarang} onChange={setUsiaSekarang} suffix="th" /><ResultBox><p className="text-[11px] text-gray-300">Persen hidup terpakai (asumsi harapan 80 th)</p><p className="text-2xl font-black text-[#EC4899]">{persenTerpakai}%</p><p className="text-xs text-gray-400 mt-2">Sisa: {sisaHari.toLocaleString("id-ID")} hari</p></ResultBox></ModalShell>)}
      {openCalc === "kebiasaan-minuman" && (<ModalShell title="Kebiasaan Minuman" subtitle="Kopi & minuman vs tabungan" onClose={handleClose}><Field label="Harga per Cup" value={hargaKopi} onChange={setHargaKopi} prefix="Rp" /><Field label="Jumlah per Hari" value={kopiPerHari} onChange={setKopiPerHari} suffix="cup" /><ResultBox><p className="text-[11px] text-gray-300">Pengeluaran 1 Tahun</p><p className="text-xl font-black text-[#F59E0B]">{fmt(kopiTahunan)}</p></ResultBox></ModalShell>)}
      {openCalc === "biaya-rokok" && (<ModalShell title="Biaya Rokok" subtitle="Bungkus/hari → uang + umur hilang" onClose={handleClose}><Field label="Rokok per Hari" value={rokokPerHari} onChange={setRokokPerHari} suffix="btg" /><Field label="Harga per Bungkus (12 btg)" value={hargaBungkus} onChange={setHargaBungkus} prefix="Rp" /><div className="grid grid-cols-2 gap-2"><ResultBox><p className="text-[11px] text-gray-300">Uang 1 Tahun</p><p className="text-sm font-black text-[#EF4444]">{fmt(rokokTahunan)}</p></ResultBox><ResultBox><p className="text-[11px] text-gray-300">Umur Hilang/th</p><p className="text-sm font-black text-[#EF4444]">{hariHilangRokok} hari</p></ResultBox></div></ModalShell>)}
      {openCalc === "split-bill" && (<ModalShell title="Split Bill" subtitle="Bagi tagihan, no drama" onClose={handleClose}><Field label="Total Tagihan" value={totalBill} onChange={setTotalBill} prefix="Rp" /><Field label="Jumlah Orang" value={orang} onChange={setOrang} suffix="org" /><ResultBox><p className="text-[11px] text-gray-300">Bayar per Orang</p><p className="text-2xl font-black text-[#10B981]">{fmt(perOrang)}</p></ResultBox></ModalShell>)}
    </div>
  );
}


