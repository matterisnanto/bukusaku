"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Monitor,
  User,
  RefreshCw,
  LogOut,
  Pencil,
  Star,
  ChevronRight,
  Grid,
  Wallet,
  Target,
  Scale,
  Zap,
  Bell,
  Bot,
  Moon,
  Sun,
  Laptop,
  Banknote,
  Layout,
  Lock,
  Fingerprint,
  Shield,
  HelpCircle,
  ExternalLink,
  AlertTriangle,
  Mail,
  PiggyBank
} from "lucide-react";
import { ModalPenyesuaianSaldo } from "@/components/modals/ModalPenyesuaianSaldo";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";

export default function PengaturanPage() {
  const router = useRouter();
  const { user, userName, dompets, editProfile, signOut } = useSupabaseData();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [currency, setCurrency] = useState("Rp");
  const [autoImport, setAutoImport] = useState(false);
  const [notifReply, setNotifReply] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [isPenyesuaianOpen, setIsPenyesuaianOpen] = useState(false);
  const [showEditName, setShowEditName] = useState(false);
  const [editName, setEditName] = useState("");
  const [savingName, setSavingName] = useState(false);

  // Hindari hydration mismatch: tema hanya diketahui setelah mount
  useEffect(() => {
    setMounted(true);
  }, []);

  const SettingSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="space-y-3 pt-2">
      <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider px-1">{title}</h3>
      <div className="dark:bg-[#131823] bg-white dark:border-gray-800 border-slate-200 rounded-2xl overflow-hidden">
        {children}
      </div>
    </div>
  );

  const SettingItem = ({ 
    icon: Icon, 
    title, 
    subtitle, 
    rightElement, 
    onClick,
    href,
    danger
  }: any) => {
    const content = (
      <div className={`flex items-center justify-between p-4 dark:active:bg-gray-800/50 active:bg-slate-200 transition-colors ${danger ? "text-red-500" : ""}`}>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${danger ? "bg-red-500/10" : "dark:bg-gray-800/50 bg-slate-100"}`}>
            <Icon className={`w-4.5 h-4.5 ${danger ? "text-red-500" : "text-gray-400"}`} />
          </div>
          <div>
            <p className="text-xs font-semibold">{title}</p>
            {subtitle && <p className="text-[10px] text-gray-400 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {rightElement}
        </div>
      </div>
    );

    if (href) return <Link href={href}>{content}</Link>;
    return <button className="w-full text-left" onClick={onClick}>{content}</button>;
  };

  const Toggle = ({ active, onToggle, disabled }: { active: boolean; onToggle: () => void; disabled?: boolean }) => (
    <button
      onClick={(e) => { e.preventDefault(); onToggle(); }}
      disabled={disabled}
      className={`w-9 h-5 rounded-full relative transition-colors ${active ? "bg-[#6C5CE7]" : "dark:bg-gray-700 bg-gray-300"} ${disabled ? "opacity-30" : ""}`}
    >
      <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.75 transition-all ${active ? "left-4.5" : "left-1"}`} />
    </button>
  );

  return (
    <div className="flex-1 min-h-screen dark:text-white text-slate-900 pb-32">
      <div className="sticky top-0 z-40 px-4 py-4 dark:bg-[#0B0E14]/95 bg-white/95 backdrop-blur-md border-b dark:border-gray-800 border-slate-200">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 rounded-xl dark:bg-[#131823] bg-white dark:border-gray-800 border-slate-200">
            <ArrowLeft className="w-4 h-4 text-gray-300" />
          </Link>
          <h1 className="text-base font-bold">Pengaturan</h1>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* <Link href="#" className="flex items-center justify-between p-4 bg-[#6C5CE7] rounded-2xl shadow-lg shadow-[#6C5CE7]/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Monitor className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Hubungkan ke Web (PC)</p>
              <p className="text-[10px] text-white/80">Buka dashboard & laporan di PC</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-white/70" />
        </Link> */}

        {/* Seksi AKUN & PROFIL */}
        <SettingSection title="Akun & Profil">
          <SettingItem 
            icon={Mail} 
            title="Sinkronisasi Awan" 
            subtitle={user?.email || "Belum masuk"} 
            rightElement={<span className="text-[9px] text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded-full">{user ? "Aktif" : "Nonaktif"}</span>}
          />
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          <SettingItem icon={RefreshCw} title="Sinkronisasi Manual" subtitle="Paksa simpan data ke awan sekarang" onClick={() => window.location.reload()} />
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          <SettingItem icon={LogOut} title="Keluar / Sign Out" subtitle="Hapus sesi login dari HP ini" onClick={async () => { await signOut(); router.push("/login"); }} />
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          <SettingItem icon={User} title="Nama Profil" subtitle={userName} rightElement={<Pencil className="w-3 h-3 text-gray-400" />} onClick={() => { setEditName(user?.user_metadata?.full_name || ""); setShowEditName(true); }} />
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          <SettingItem icon={Zap} title="Tipe Akun" rightElement={<div className="flex items-center gap-2 text-[#6C5CE7] text-xs">Pribadi</div>} />
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          {/* <SettingItem 
            icon={Star} 
            title="Hapus Iklan & Fitur Pro" 
            subtitle="Mulai dari Rp12.500/bulan" 
            rightElement={<div className="px-2 py-1 bg-[#6C5CE7] rounded-lg text-[10px] font-bold flex items-center gap-1">PRO <ChevronRight className="w-3 h-3" /></div>} 
          /> */}
        </SettingSection>

        {/* Seksi PENGELOLAAN KEUANGAN */}
        <SettingSection title="Pengelolaan Keuangan">
          <SettingItem icon={Grid} title="Kelola Kategori" subtitle="Atur ikon dan nama kategori" href="#" />
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          <SettingItem icon={Wallet} title="Kelola Dompet" subtitle="Tambah atau edit dompet/rekening" href="/dompet" />
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          <SettingItem icon={PiggyBank} title="Target Tabungan" subtitle="Rencanakan dan pantau target menabung" href="/target-tabungan" />
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          <SettingItem 
            icon={Scale} 
            title="Sesuaikan Saldo" 
            subtitle="Saldo saat ini: Rp1.000.000" 
            onClick={() => setIsPenyesuaianOpen(true)}
            rightElement={<Pencil className="w-3.5 h-3.5 text-gray-400" />} 
          />
        </SettingSection>

        {/* Seksi OTOMATISASI (BETA) */}
        <SettingSection title="Otomatisasi (BETA)">
          {/* <div className="p-4 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-xl bg-gray-800/50 flex items-center justify-center shrink-0">
                  <Bell className="w-4.5 h-4.5 text-gray-400" />
                </div>
                <div>
                  <p className="text-xs font-semibold">Aktifkan auto-import dari notifikasi</p>
                  <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">Catat-in baca notifikasi bank/e-wallet dan buat draf transaksi otomatis.</p>
                </div>
              </div>
              <Toggle active={autoImport} onToggle={() => setAutoImport(!autoImport)} />
            </div>
            {autoImport && (
              <div className="pl-12 flex items-center justify-between border-t border-gray-800 pt-4">
                <p className="text-[11px] text-gray-300 font-medium">Tampilkan notifikasi balasan saat transaksi terdeteksi</p>
                <Toggle active={notifReply} onToggle={() => setNotifReply(!notifReply)} />
              </div>
            )}
          </div> */}
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          <SettingItem 
            icon={Bot} 
            title="Hubungkan Bot Telegram" 
            subtitle="Catat transaksi dengan mengirim chat atau foto struk ke bot" 
            rightElement={<ChevronRight className="w-4 h-4 text-gray-600" />}
          />
        </SettingSection>

        {/* Seksi TAMPILAN & FORMAT */}
        <SettingSection title="Tampilan & Format">
          <div className="p-4 space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Moon className="w-3.5 h-3.5 text-gray-400" />
                <p className="text-[11px] font-bold text-gray-400 uppercase">Tema</p>
              </div>
              <div className="grid grid-cols-3 gap-2 dark:bg-[#0B0E14] bg-slate-100 p-1 rounded-xl dark:border-gray-800 border-slate-200 border">
                {([
                  { label: "Sistem", value: "system", Icon: Laptop },
                  { label: "Terang", value: "light", Icon: Sun },
                  { label: "Gelap", value: "dark", Icon: Moon },
                ] as const).map(({ label, value, Icon }) => {
                  const active = mounted && theme === value;
                  return (
                    <button
                      key={value}
                      onClick={() => setTheme(value)}
                      aria-pressed={active}
                      className={`py-2 text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 border ${
                        active
                          ? "bg-[#6C5CE7] text-white border-[#6C5CE7]"
                          : "text-gray-500 hover:text-gray-300 border-transparent"
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex items-center gap-2">
                <Banknote className="w-3.5 h-3.5 text-gray-400" />
                <p className="text-[11px] font-bold text-gray-400 uppercase">Mata Uang Utama</p>
              </div>
              <div className="grid grid-cols-3 gap-2 dark:bg-[#0B0E14] bg-slate-100 p-1 rounded-xl dark:border-gray-800 border-slate-200 border">
                {["Rp", "$", "RM"].map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={`py-2 text-[11px] font-bold rounded-lg transition-all ${
                      currency === c ? "bg-[#6C5CE7] text-white" : "text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* <div className="space-y-2.5 pt-2">
              <div className="flex items-center gap-2">
                <Layout className="w-3.5 h-3.5 text-gray-400" />
                <p className="text-[11px] font-bold text-gray-400 uppercase">Mode Ringkasan Widget (4x2)</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button className="p-3 rounded-xl border-2 border-[#6C5CE7] bg-[#6C5CE7]/5 text-left">
                  <p className="text-[10px] font-bold text-[#6C5CE7]">Arus Kas Hari Ini</p>
                  <p className="text-[9px] text-gray-400 mt-1">Pemasukan vs Pengeluaran</p>
                </button>
                <button className="p-3 rounded-xl border border-gray-800 bg-[#0B0E14] text-left">
                  <p className="text-[10px] font-bold text-gray-300">Saldo Kas & Dompet</p>
                  <p className="text-[9px] text-gray-400 mt-1">Total aset cair Anda</p>
                </button>
              </div>
            </div> */}
          </div>
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          {/* <SettingItem icon={ExternalLink} title="Pasang Widget ke Homescreen" rightElement={<ChevronRight className="w-4 h-4 text-gray-600" />} /> */}
        </SettingSection>

        {/* Seksi KEAMANAN & PRIVASI */}
        <SettingSection title="Keamanan & Privasi">
          <SettingItem 
            icon={Lock} 
            title="Buat PIN Keamanan" 
            rightElement={<span className="text-[10px] font-bold text-gray-500">Belum diatur <ChevronRight className="w-3 h-3 inline ml-1" /></span>}
          />
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          {/* <div className="p-4 flex items-center justify-between">
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-xl bg-gray-800/50 flex items-center justify-center">
                <Fingerprint className="w-4.5 h-4.5 text-gray-400" />
              </div>
              <div>
                <p className="text-xs font-semibold">Sidik Jari / Wajah</p>
                <p className="text-[10px] text-gray-500 mt-0.5">Aktifkan PIN terlebih dahulu</p>
              </div>
            </div>
            <Toggle active={biometric} onToggle={() => {}} disabled />
          </div> */}
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          <SettingItem icon={Shield} title="Kebijakan Privasi" />
          <div className="h-px dark:bg-gray-800 bg-slate-200 mx-4" />
          <SettingItem icon={HelpCircle} title="Bantuan & Lapor Kendala" />
        </SettingSection>

        {/* Seksi TINGKAT LANJUT */}
        <SettingSection title="Tingkat Lanjut">
          <SettingItem 
            icon={AlertTriangle} 
            title="Reset Data Transaksi" 
            danger 
            onClick={() => setShowResetModal(true)}
          />
        </SettingSection>

        {/* Banners */}
        <div className="space-y-3 pt-4">
          <button className="w-full p-4 rounded-2xl dark:bg-gradient-to-br dark:from-[#131823] dark:to-[#0B0E14] bg-gradient-to-br from-white to-slate-100 dark:border-gray-800 border-slate-200 border text-left flex items-center justify-between group">
            <div>
              <p className="text-xs font-bold dark:text-white text-slate-900">Butuh Bantuan atau Lapor Kendala?</p>
              <p className="text-[10px] text-gray-400 mt-1">Kami siap membantu lewat WhatsApp / Telegram</p>
            </div>
            <ChevronRight className="w-4 h-4 dark:text-gray-600 text-slate-400 dark:group-hover:text-white group-hover:text-slate-900 transition-colors" />
          </button>
          
          
        </div>

        <p className="text-center text-[10px] text-gray-600 py-6">
          BukuSaku v2.4.0 (Build 2026.09.14)<br />
          Handcrafted with ❤️ for your financial freedom.
        </p>
      </div>

      {/* Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => setShowResetModal(false)}>
          <div className="w-full max-w-xs rounded-2xl dark:bg-[#131823] bg-white dark:border-gray-800 border-slate-200 p-6 space-y-4 text-center shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold dark:text-white text-slate-900">Reset Seluruh Data?</h3>
              <p className="text-[11px] text-gray-400 leading-relaxed">Yakin ingin menghapus seluruh data transaksi secara permanen? Tindakan ini tidak bisa dibatalkan.</p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button onClick={() => setShowResetModal(false)} className="py-2.5 rounded-xl dark:bg-gray-800 bg-slate-200 text-[11px] font-bold dark:text-gray-300 text-slate-700">
                Batal
              </button>
              <button
                onClick={() => {
                  setShowResetModal(false);
                  alert("Data direset.");
                }}
                className="py-2.5 rounded-xl bg-red-600 text-[11px] font-bold text-white"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Penyesuaian Saldo */}
      <ModalPenyesuaianSaldo 
        isOpen={isPenyesuaianOpen} 
        dompets={dompets} 
        onClose={() => setIsPenyesuaianOpen(false)}
        onSave={(data) => {
          console.log("Saving balance adjustment", data);
          setIsPenyesuaianOpen(false);
        }}
      />

{/* Edit Name Modal */}
      {showEditName && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => setShowEditName(false)}>
          <div className="w-full max-w-xs rounded-2xl dark:bg-[#131823] bg-white dark:border-gray-800 border-slate-200 p-6 space-y-4 shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-sm font-bold dark:text-white text-slate-900 text-center">Ubah Nama Profil</h3>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full p-3 rounded-xl dark:bg-[#0B0E14] bg-slate-100 dark:border-gray-800 border-slate-200 text-xs dark:text-white text-slate-900 focus:outline-none focus:border-[#6C5CE7]"
              placeholder="Masukkan nama baru..."
            />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button onClick={() => setShowEditName(false)} className="py-2.5 rounded-xl dark:bg-gray-800 bg-slate-200 text-[11px] font-bold dark:text-gray-300 text-slate-700">Batal</button>
              <button
                onClick={async () => {
                  if (!editName.trim()) return;
                  setSavingName(true);
                  try { await editProfile(editName.trim()); } catch {}
                  setSavingName(false);
                  setShowEditName(false);
                }}
                disabled={savingName || !editName.trim()}
                className="py-2.5 rounded-xl bg-[#6C5CE7] text-[11px] font-bold text-white disabled:opacity-50"
              >
                {savingName ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}