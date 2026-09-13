# Application Specification: BukuSaku Web Application

## 1. Executive Summary & Vision
**BukuSaku** adalah aplikasi pembukuan keuangan pribadi dan UMKM berbasis AI yang mengombinasikan pencatatan berbasis suara (*voice command*), pengenalan nota belanja (*OCR vision*), manajemen multi-dompet, analisis kesehatan finansial otomatis, dan kalkulator audit gaya hidup (*Reality Check*).

Aplikasi web ini dirancang secara presisi (*pixel-perfect*) dengan pendekatan *Mobile-First Web App* yang responsif (maksimal lebar `max-w-md` di desktop) serta mengusung tema *Dark Mode* modern.

---

## 2. Tech Stack & Library Ecosystem
- **Frontend Framework**: Next.js (App Router, React 18+, TypeScript)
- **Styling & UI Components**: Tailwind CSS, Lucide React Icons, Framer Motion (animasi & transisi)
- **Database & Authentication**: Supabase (PostgreSQL, Row Level Security, Auth, Storage Bucket untuk nota/resi)
- **Data Visualization**: Recharts / Chart.js (grafik tren alur kas & distribusi kategori)
- **AI & Processing Engine**:
  - **Speech-to-Text**: Web Speech API (Native Browser) atau OpenAI Whisper API.
  - **Structured Parsing (NLP)**: Gemini API / OpenAI GPT-4o-mini dengan *Structured JSON Output*.
  - **OCR Vision**: Gemini Vision API untuk ekstraksi detail foto nota belanja.

---

## 3. Design System & Theme Rules
- **Theme**: Dark Mode Default (Selalu aktif).
- **Color Palette**:
  - `Background Utama`: `#0B0E14`
  - `Card / Container`: `#131823`
  - `Primary Accent`: `#6C5CE7` (Ungu Khas BukuSaku)
  - `Text Primary`: `#FFFFFF`
  - `Text Secondary`: `#9CA3AF`
  - `Status Income / Pemasukan`: `#10B981` (Hijau)
  - `Status Expense / Pengeluaran`: `#EF4444` (Merah)
  - `Border / Divider`: `#1F2937`
- **Layout Architecture**:
  - Container responsif *Mobile Frame* (maksimal lebar `max-w-md` di layar desktop dengan shadow kartu).
  - **Bottom Navigation Bar (5 Fixed Tabs)**:
    1. **Beranda**: Ringkasan saldo total (dengan toggle hide/show), Pemasukan/Pengeluaran, slider Dompet Saya, Pantauan Anggaran, Target Tabungan, Quick Actions (Transfer, Scan Struk, Cetak PDF, Telegram), dan Transaksi Terbaru.
    2. **Laporan**: Visualisasi grafik alur kas (Pemasukan vs Pengeluaran), Laba Bersih, breakdown Pengeluaran per Kategori, dan tautan Web Dashboard (Export PDF/Excel).
    3. **Mic Suara (Floating Middle Button)**: Tombol melayang di tengah navigasi untuk memicu modal catat suara AI.
    4. **Analisis**: Card insight & peringatan kesehatan keuangan otomatis dari AI (defisit, lonjakan pengeluaran, pengingat harian).
    5. **Realita**: Modul kalkulator finansial & audit kebiasaan (*Reality Check*).

---

## 4. Database Schema (Supabase PostgreSQL)

```sql
-- 1. Tabel Dompet / Wallets
CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  balance NUMERIC(15, 2) DEFAULT 0,
  icon VARCHAR(50) DEFAULT 'wallet',
  color VARCHAR(20) DEFAULT '#6C5CE7',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabel Transaksi / Transactions
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  wallet_id UUID REFERENCES wallets(id) ON DELETE CASCADE,
  target_wallet_id UUID REFERENCES wallets(id) ON DELETE SET NULL, -- Untuk transfer antar dompet
  type VARCHAR(20) CHECK (type IN ('pemasukan', 'pengeluaran', 'penyesuaian', 'transfer')),
  amount NUMERIC(15, 2) NOT NULL,
  admin_fee NUMERIC(15, 2) DEFAULT 0,
  category VARCHAR(50) NOT NULL,
  note TEXT,
  receipt_url TEXT,
  date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tabel Anggaran / Budgets
CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  category VARCHAR(50) NOT NULL,
  monthly_limit NUMERIC(15, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Tabel Target Tabungan / Savings Goals
CREATE TABLE savings_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL,
  target_amount NUMERIC(15, 2) NOT NULL,
  current_amount NUMERIC(15, 2) DEFAULT 0,
  deadline DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 5. Detailed Module & Feature Specifications

### Modul 1: Beranda & Dashboard Utama
- **Header Keuangan**:
  - Menampilkan nama profil (misal: "Keuangan Mamat"), indikator status sinkronisasi awan, icon notifikasi, dan tombol pengaturan (`SettingsIcon`).
  - **Kartu Total Saldo**: Menampilkan gabungan saldo seluruh dompet, Pemasukan (+Rp X), Pengeluaran (-Rp Y), serta tombol visibilitas mata (`EyeIcon`) untuk menyembunyikan/menampilkan angka nominal.
- **Manajemen Aset**:
  - Slider/Horizontal List **Dompet Saya** (misal: *Dompet Utama Rp 1.000.000*) dilengkapi tombol *+ Kelola Dompet*.
  - Kartu **Pantauan Anggaran (Budgeting)**: Indikator kontrol pengeluaran dengan tombol *Kelola*.
  - Kartu **Target Tabungan**: Menampilkan jumlah target tabungan aktif beserta tombol navigasi rincian.
- **Quick Action Grid (4 Tombol Pintas)**:
  - Tombol aksi cepat: **Transfer**, **Scan Struk**, **Cetak PDF**, dan **Telegram** (bot integration).
- **Riwayat Transaksi Terbaru**:
  - Daftar transaksi harian lengkap dengan ikon kategori, catatan transaksi, tanggal/waktu, serta nominal berwarna (hijau pemasukan, merah pengeluaran).

---

### Modul 2: Kelola Dompet, Transfer & Penyesuaian Saldo
- **Tambah Dompet Kustom**:
  - Form pembuatan dompet: Input Nama Dompet, Total Uang di Dompet (Rp), Pilihan Grid Ikon (Wallet, Card, Bank, PiggyBank, Store, Home, Briefcase, Dollar, Bag, Gift, dll.), dan Pilihan Grid Warna Aksen.
- **Detail Dompet**:
  - Layar khusus menampilkan Saldo Saat Ini, Pemasukan Bulan Ini, Pengeluaran Bulan Ini, serta 3 tombol aksi cepat: **Transfer**, **Sesuaikan**, dan **Catat**.
- **Penyesuaian Saldo (Balance Reconciliation)**:
  - Dialog modal *Sesuaikan Saldo*: Pengguna memasukkan **Saldo Aktual (Rp)** uang fisik secara nyata.
  - Sistem secara otomatis menghitung selisih saldo digital vs fisik, lalu menerbitkan transaksi bertipe `penyesuaian` (*reconciliation*) secara otomatis.
- **Transfer Antar Dompet**:
  - Form pemilihan Tanggal Transaksi, Nominal Transaksi (Rp), Pilih Dompet Asal (*Dari Dompet*), Pilih Dompet Tujuan (*Ke Dompet*).
  - Biaya Transfer (opsional) lengkap dengan *quick selection chips* (Rp 2.500 & Rp 6.500) serta Input Catatan Opsional.

---

### Modul 3: Pencatatan Transaksi AI (Suara & Scan Nota)
- **Fitur Catat Suara (Voice Command - Floating Mic)**:
  - Layar/Modal interaktif dengan indikator tombol mikrofon melayang di tengah navigasi.
  - Menampilkan panduan contoh ucapan kontekstual:
    - *"Jual nasi bungkus 15 ribu"*
    - *"Kulakan bahan setengah juta"*
    - *"Token listrik 50 ribu"*
    - *"Gaji karyawan sejuta"*
  - **AI Parsing Pipeline**:
    1. Browser merekam audio via `Web Speech API` / `Whisper`.
    2. Teks dikirim ke Gemini API / OpenAI dengan prompt terstruktur.
    3. AI mengembalikan objek JSON:
       ```json
       {
         "type": "pengeluaran",
         "amount": 50000,
         "category": "Tagihan & Listrik",
         "note": "Token listrik"
       }
       ```
- **Manual Input**:
  - Toggle pilihan Tipe (*Pemasukan* / *Pengeluaran*), Tanggal Transaksi, Nominal (Rp), Pilih Dompet.
  - Grid Kategori: *Gaji & Bonus*, *Uang Saku*, *Penyesuaian Saldo*, *Transfer Antar Dompet*, *Belanja & Hiburan*, *Biaya Transfer*, *Lain-lain*, *+ Tambah*.
  - Input Catatan (opsional) dan Lampiran Foto Nota/Resi (`Tambah Foto Nota`).
- **Scan Nota (OCR Vision)**:
  - Mengambil foto dari kamera atau mengunggah nota belanja dari galeri.
  - Gemini Vision API mengekstrak Total Harga, Nama Toko, dan Tanggal secara otomatis.

---

### Modul 4: Laporan Keuangan & Visualisasi
- **Filter Komprehensif**:
  - Rentang Waktu: *Harian*, *Mingguan*, *Bulanan*, *Custom*.
  - Filter Dompet: *Semua*, *Dompet Utama*, dll.
  - Filter Kategori Pemasukan (*Gaji & Bonus*, *Penyesuaian Saldo*, *Lain-lain*) dan Pengeluaran (*Belanja & Hiburan*, *Biaya Transfer*, dll.).
- **Grafik Tren Alur Kas**:
  - Grafik garis interaktif (*Line Chart*) membandingkan kurva **Pemasukan** (Hijau) vs **Pengeluaran** (Merah).
- **Laba Bersih & Breakdown Kategori**:
  - Menampilkan statistik Pemasukan, Pengeluaran, dan **Laba Bersih** (`Pemasukan - Pengeluaran`).
  - Progress bar/diagram **Pengeluaran per Kategori** beserta nilai nominal dan persentasenya.
- **Ekspor Data & Web Dashboard**:
  - Banner *Export PDF & Excel lengkap via PC* (menghubungkan ke Web Dashboard).
  - Tombol **Bagikan Laporan**.

---

### Modul 5: Analisis Keuangan AI (Health Monitor)
- **Sistem Insight Otomatis**:
  - Kartu notifikasi/peringatan pintar yang mendeteksi pola keuangan pengguna secara otomatis:
    - *Peringatan Defisit*: "Uang keluar lebih banyak Rp X dari yang masuk minggu ini. Evaluasi mana yang bisa ditunda."
    - *Pengingat Pencatatan*: "Sudah 3 hari tanpa pemasukan tercatat. Ada transferan atau uang masuk yang lupa dicatat?"
    - *Peringatan Lonjakan*: "Pengeluaran hari ini (Rp Y) lebih dari 2x rata-rata harian (Rp Z). Ada pengeluaran besar yang tak terduga?"

---

### Modul 6: Reality Check (Kalkulator Gaya Hidup)
Daftar kartu kalkulator interaktif yang terbagi dalam 3 kategori utama:
1. **Keuangan**:
   - *Pemborosan Uang*: Pengeluaran harian -> akumulasi kerugian tahunan.
   - *Jebakan Langganan*: Langganan bulanan -> total pengeluaran tahunan.
   - *Realita Gaji*: Gaji dipecah sampai per detik jam kerja nyata.
   - *Bunga Majemuk*: Hitung potensi investasi awal -> pensiun kaya.
2. **Waktu & Hidup**:
   - *Pemborosan Waktu*: Jam/hari -> hari/tahun terbuang.
   - *Realita Layar*: Bulan hidup yang dihabiskan di depan layar smartphone.
   - *Hutang Tidur*: Defisit tidur -> dampak kerugian jangka panjang.
   - *Realita Usia*: Persentase estimasi usia hidup yang sudah terpakai.
3. **Kebiasaan**:
   - *Kebiasaan Minuman*: Kopi & minuman harian vs potensi tabungan.
   - *Biaya Rokok*: Bungkus/hari -> nominal uang + umur yang hilang.
   - *Split Bill*: Kalkulator pembagi tagihan makan bersama teman secara adil.

---

### Modul 7: Pengaturan, Otomatisasi & Keamanan
- **Akun & Profil**: Sinkronisasi Awan, Sinkronisasi Manual, Nama Profil, Tipe Akun (Pribadi/UMKM), Pengelolaan Kategori & Dompet, Target Tabungan.
- **Otomatisasi**:
  - Auto-import transaksi dari notifikasi 27 jenis bank/e-wallet.
  - Integrasi Bot Telegram (catat transaksi via chat/foto struk ke bot).
- **Tampilan & Format**:
  - Pilihan Tema (*Sistem*, *Terang*, *Gelap*).
  - Pilihan Mata Uang (*Rp - Rupiah*, *$ - Dollar*, *RM - Ringgit*).
  - Mode Ringkasan Widget (4x2) & Pintasan Widget Home Screen.
- **Keamanan & Privasi**:
  - Proteksi PIN Keamanan dan Biometrik (Sidik Jari / Wajah).
  - Opsi Reset Data Transaksi (Hapus seluruh data transaksi secara permanen).

---

## 6. Execution Workflow with Cline Assistant
1. **Fase 1**: Setup Framework Next.js, Tailwind CSS, Supabase Client, dan File `.clinerules`.
2. **Fase 2**: Buat komponen Layout Shell (Mobile View Frame, Top Header, dan 5-Tab Bottom Navigation).
3. **Fase 3**: Buat skema database Supabase PostgreSQL dan integrasikan CRUD Dompet & Transaksi.
4. **Fase 4**: Bangun modul modal Catat Suara AI & Scan Struk (Vision OCR).
5. **Fase 5**: Bangun halaman Laporan (Recharts) & Modul Kalkulator Reality Check.
6. **Fase 6**: Verifikasi bebas error (`npm run build`) & *Git Push* otomatis ke GitHub.
