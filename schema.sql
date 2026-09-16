-- ====================================================================
-- BUKUSAKU DATABASE SCHEMA (SUPABASE POSTGRESQL)
-- ====================================================================

-- Enable Extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------------------
-- 1. TABEL WALLETS (DOMPET)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  balance NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  icon VARCHAR(50) NOT NULL DEFAULT 'wallet',
  color VARCHAR(20) NOT NULL DEFAULT '#6C5CE7',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- 2. TABEL CATEGORIES (KATEGORI TRANSAKSI)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- NULL means default system category
  name VARCHAR(50) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('pemasukan', 'pengeluaran', 'both')),
  icon VARCHAR(50) DEFAULT 'tag',
  color VARCHAR(20) DEFAULT '#9CA3AF',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- 3. TABEL TRANSACTIONS (PENCATATAN TRANSAKSI)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
  target_wallet_id UUID REFERENCES public.wallets(id) ON DELETE SET NULL, -- Diisi jika type = 'transfer'
  type VARCHAR(20) NOT NULL CHECK (type IN ('pemasukan', 'pengeluaran', 'penyesuaian', 'transfer')),
  amount NUMERIC(15, 2) NOT NULL CHECK (amount >= 0),
  admin_fee NUMERIC(15, 2) DEFAULT 0.00 CHECK (admin_fee >= 0),
  category VARCHAR(50) NOT NULL,
  note TEXT,
  receipt_url TEXT,
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- 4. TABEL BUDGETS (PANTAUAN ANGGARAN BULANAN)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category VARCHAR(50) NOT NULL,
  monthly_limit NUMERIC(15, 2) NOT NULL CHECK (monthly_limit > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_category_budget UNIQUE (user_id, category)
);

-- --------------------------------------------------------------------
-- 5. TABEL SAVINGS_GOALS (TARGET TABUNGAN)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.savings_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL,
  target_amount NUMERIC(15, 2) NOT NULL CHECK (target_amount > 0),
  current_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00 CHECK (current_amount >= 0),
  deadline DATE,
  icon VARCHAR(50) DEFAULT 'target',
  color VARCHAR(20) DEFAULT '#10B981',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- 6. TABEL AI_INSIGHTS (ANALISIS FINANSIAL AI)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ai_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL CHECK (type IN ('defisit', 'lonjakan_pengeluaran', 'pengingat', 'info')),
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- 7. TRIGGER LOGIC: AUTOMATIC WALLET BALANCE ADJUSTMENT
-- --------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_transaction_balance_update()
RETURNS TRIGGER AS $$
BEGIN
  -- Aksi saat INSERT transaksi baru
  IF (TG_OP = 'INSERT') THEN
    IF NEW.type = 'pemasukan' THEN
      UPDATE public.wallets
      SET balance = balance + NEW.amount, updated_at = NOW()
      WHERE id = NEW.wallet_id;

    ELSIF NEW.type = 'pengeluaran' THEN
      UPDATE public.wallets
      SET balance = balance - NEW.amount, updated_at = NOW()
      WHERE id = NEW.wallet_id;

    ELSIF NEW.type = 'transfer' THEN
      -- Kurangi dari dompet asal (nominal + biaya admin)
      UPDATE public.wallets
      SET balance = balance - (NEW.amount + COALESCE(NEW.admin_fee, 0)), updated_at = NOW()
      WHERE id = NEW.wallet_id;

      -- Tambahkan ke dompet tujuan (hanya nominal)
      IF NEW.target_wallet_id IS NOT NULL THEN
        UPDATE public.wallets
        SET balance = balance + NEW.amount, updated_at = NOW()
        WHERE id = NEW.target_wallet_id;
      END IF;

    ELSIF NEW.type = 'penyesuaian' THEN
      -- Penyesuaian langsung mengubah saldo dompet ke nominal baru
      UPDATE public.wallets
      SET balance = NEW.amount, updated_at = NOW()
      WHERE id = NEW.wallet_id;
    END IF;

  -- Aksi saat DELETE transaksi
  ELSIF (TG_OP = 'DELETE') THEN
    IF OLD.type = 'pemasukan' THEN
      UPDATE public.wallets
      SET balance = balance - OLD.amount, updated_at = NOW()
      WHERE id = OLD.wallet_id;

    ELSIF OLD.type = 'pengeluaran' THEN
      UPDATE public.wallets
      SET balance = balance + OLD.amount, updated_at = NOW()
      WHERE id = OLD.wallet_id;

    ELSIF OLD.type = 'transfer' THEN
      UPDATE public.wallets
      SET balance = balance + (OLD.amount + COALESCE(OLD.admin_fee, 0)), updated_at = NOW()
      WHERE id = OLD.wallet_id;

      IF OLD.target_wallet_id IS NOT NULL THEN
        UPDATE public.wallets
        SET balance = balance - OLD.amount, updated_at = NOW()
        WHERE id = OLD.target_wallet_id;
      END IF;
    END IF;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create Trigger on Transactions
DROP TRIGGER IF EXISTS trg_update_wallet_balance ON public.transactions;
CREATE TRIGGER trg_update_wallet_balance
AFTER INSERT OR DELETE ON public.transactions
FOR EACH ROW
EXECUTE FUNCTION public.handle_transaction_balance_update();

-- --------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- --------------------------------------------------------------------

-- Enable RLS
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_insights ENABLE ROW LEVEL SECURITY;

-- Policies for Wallets
CREATE POLICY "Users can manage their own wallets"
ON public.wallets FOR ALL USING (auth.uid() = user_id);

-- Policies for Categories
CREATE POLICY "Users can view default or their own categories"
ON public.categories FOR SELECT USING (user_id IS NULL OR auth.uid() = user_id);

CREATE POLICY "Users can insert/update/delete their own categories"
ON public.categories FOR ALL USING (auth.uid() = user_id);

-- Policies for Transactions
CREATE POLICY "Users can manage their own transactions"
ON public.transactions FOR ALL USING (auth.uid() = user_id);

-- Policies for Budgets
CREATE POLICY "Users can manage their own budgets"
ON public.budgets FOR ALL USING (auth.uid() = user_id);

-- Policies for Savings Goals
CREATE POLICY "Users can manage their own savings goals"
ON public.savings_goals FOR ALL USING (auth.uid() = user_id);

-- Policies for AI Insights
CREATE POLICY "Users can view and manage their own AI insights"
ON public.ai_insights FOR ALL USING (auth.uid() = user_id);

-- --------------------------------------------------------------------
-- 9. DEFAULT SEED DATA (DEFAULT CATEGORIES)
-- --------------------------------------------------------------------
INSERT INTO public.categories (name, type, icon, color) VALUES
  ('Gaji & Bonus', 'pemasukan', 'banknote', '#10B981'),
  ('Uang Saku', 'pemasukan', 'wallet', '#3B82F6'),
  ('Penjualan', 'pemasukan', 'shopping-bag', '#8B5CF6'),
  ('Belanja & Hiburan', 'pengeluaran', 'shopping-cart', '#EF4444'),
  ('Makanan & Minuman', 'pengeluaran', 'utensils', '#F59E0B'),
  ('Tagihan & Listrik', 'pengeluaran', 'zap', '#EC4899'),
  ('Transportasi', 'pengeluaran', 'car', '#06B6D4'),
  ('Biaya Transfer', 'pengeluaran', 'credit-card', '#64748B'),
  ('Penyesuaian Saldo', 'both', 'refresh-cw', '#6C5CE7'),
  ('Transfer Antar Dompet', 'both', 'arrow-left-right', '#8B5CF6'),
  ('Lain-lain', 'both', 'more-horizontal', '#9CA3AF')
ON CONFLICT DO NOTHING;
