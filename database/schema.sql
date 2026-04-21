-- ============================================================
-- MoneyBrain AI – Supabase PostgreSQL Schema
-- Run this entire file in your Supabase SQL editor
-- Project Settings → SQL Editor → New Query → Paste → Run
-- ============================================================

-- Required extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. USERS
-- Core authentication table
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),                    -- NULL for OAuth-only users
  phone         VARCHAR(20),
  auth_provider VARCHAR(20)  DEFAULT 'email',    -- 'email' | 'google'
  avatar_url    TEXT,                             -- Google profile picture
  is_verified   BOOLEAN      DEFAULT FALSE,
  created_at    TIMESTAMPTZ  DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ============================================================
-- 2. FINANCIAL PROFILES
-- One-to-one with users; updated whenever user saves profile
-- ============================================================
CREATE TABLE IF NOT EXISTS financial_profiles (
  id                    UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  income                NUMERIC(15,2),
  expenses              NUMERIC(15,2),
  savings               NUMERIC(15,2),
  age                   INTEGER,
  risk_tolerance        VARCHAR(20)  CHECK (risk_tolerance IN ('conservative','moderate','aggressive')),
  goal                  VARCHAR(50),
  existing_investments  NUMERIC(15,2) DEFAULT 0,
  time_horizon          INTEGER,
  health_score          INTEGER,
  created_at            TIMESTAMPTZ  DEFAULT NOW(),
  updated_at            TIMESTAMPTZ  DEFAULT NOW(),
  UNIQUE (user_id)
);
CREATE INDEX IF NOT EXISTS idx_fp_user ON financial_profiles(user_id);

-- ============================================================
-- 3. INVESTMENTS
-- User's actual investment portfolio entries
-- ============================================================
CREATE TABLE IF NOT EXISTS investments (
  id             UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type           VARCHAR(30)  CHECK (type IN ('sip','mutual_fund','stock','etf','fd','ppf','nps','gold','other')),
  name           VARCHAR(200) NOT NULL,
  amount         NUMERIC(15,2),
  units          NUMERIC(15,4),
  purchase_price NUMERIC(15,2),
  current_price  NUMERIC(15,2),
  notes          TEXT,
  created_at     TIMESTAMPTZ  DEFAULT NOW(),
  updated_at     TIMESTAMPTZ  DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_inv_user ON investments(user_id);
CREATE INDEX IF NOT EXISTS idx_inv_type ON investments(type);

-- ============================================================
-- 4. LOANS
-- Loan eligibility checks and application records
-- ============================================================
CREATE TABLE IF NOT EXISTS loans (
  id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  loan_type     VARCHAR(20)  CHECK (loan_type IN ('home','personal','car','education','business')),
  amount        NUMERIC(15,2) NOT NULL,
  tenure_years  INTEGER      NOT NULL,
  interest_rate NUMERIC(5,2),
  monthly_emi   NUMERIC(12,2),
  credit_score  INTEGER,
  status        VARCHAR(20)  CHECK (status IN ('eligible','not_eligible','applied','approved','rejected','disbursed')),
  bank_name     VARCHAR(100),
  notes         TEXT,
  created_at    TIMESTAMPTZ  DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_loans_user   ON loans(user_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans(status);

-- ============================================================
-- 5. DOCUMENTS
-- Uploaded financial documents + AI analysis results
-- ============================================================
CREATE TABLE IF NOT EXISTS documents (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name       VARCHAR(255) NOT NULL,
  document_type   VARCHAR(30)  CHECK (document_type IN ('bank_statement','salary_slip','itr','investment_statement','other')),
  content_preview TEXT,
  ai_analysis     TEXT,
  file_size_kb    INTEGER,
  created_at      TIMESTAMPTZ  DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_docs_user ON documents(user_id);

-- ============================================================
-- 6. AI RECOMMENDATIONS
-- Every AI output is stored here for history and audit
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_recommendations (
  id               UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type             VARCHAR(30)  CHECK (type IN ('profile_analysis','portfolio_optimization','chat','document_analysis','loan_advice')),
  recommendation   TEXT        NOT NULL,
  profile_snapshot JSONB,
  is_read          BOOLEAN      DEFAULT FALSE,
  created_at       TIMESTAMPTZ  DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_recs_user    ON ai_recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_recs_type    ON ai_recommendations(type);
CREATE INDEX IF NOT EXISTS idx_recs_created ON ai_recommendations(created_at DESC);

-- ============================================================
-- 7. STOCK WATCHLIST
-- Per-user list of tracked NSE/BSE stocks
-- ============================================================
CREATE TABLE IF NOT EXISTS stock_watchlist (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  symbol     VARCHAR(30)  NOT NULL,
  name       VARCHAR(200),
  sector     VARCHAR(60),
  buy_price  NUMERIC(12,2),
  notes      TEXT,
  created_at TIMESTAMPTZ  DEFAULT NOW(),
  UNIQUE (user_id, symbol)
);
CREATE INDEX IF NOT EXISTS idx_wl_user ON stock_watchlist(user_id);

-- ============================================================
-- AUTO-UPDATE TIMESTAMPS
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_col()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_ts     BEFORE UPDATE ON users               FOR EACH ROW EXECUTE FUNCTION update_updated_at_col();
CREATE TRIGGER trg_fp_ts        BEFORE UPDATE ON financial_profiles   FOR EACH ROW EXECUTE FUNCTION update_updated_at_col();
CREATE TRIGGER trg_inv_ts       BEFORE UPDATE ON investments           FOR EACH ROW EXECUTE FUNCTION update_updated_at_col();
CREATE TRIGGER trg_loans_ts     BEFORE UPDATE ON loans                 FOR EACH ROW EXECUTE FUNCTION update_updated_at_col();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Users can only access their own rows
-- ============================================================
ALTER TABLE financial_profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE investments          ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans                ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents            ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_recommendations   ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_watchlist      ENABLE ROW LEVEL SECURITY;

-- Policies (service-role key bypasses RLS automatically on the backend)
CREATE POLICY "own_profile"     ON financial_profiles  FOR ALL USING (user_id::text = current_setting('request.jwt.claims',true)::json->>'sub');
CREATE POLICY "own_investments" ON investments          FOR ALL USING (user_id::text = current_setting('request.jwt.claims',true)::json->>'sub');
CREATE POLICY "own_loans"       ON loans                FOR ALL USING (user_id::text = current_setting('request.jwt.claims',true)::json->>'sub');
CREATE POLICY "own_documents"   ON documents            FOR ALL USING (user_id::text = current_setting('request.jwt.claims',true)::json->>'sub');
CREATE POLICY "own_recs"        ON ai_recommendations   FOR ALL USING (user_id::text = current_setting('request.jwt.claims',true)::json->>'sub');
CREATE POLICY "own_watchlist"   ON stock_watchlist      FOR ALL USING (user_id::text = current_setting('request.jwt.claims',true)::json->>'sub');

-- ============================================================
-- TABLE RELATIONSHIPS SUMMARY
-- users (1) ──< (∞) financial_profiles  [user_id FK]
-- users (1) ──< (∞) investments          [user_id FK]
-- users (1) ──< (∞) loans                [user_id FK]
-- users (1) ──< (∞) documents            [user_id FK]
-- users (1) ──< (∞) ai_recommendations   [user_id FK]
-- users (1) ──< (∞) stock_watchlist      [user_id FK]
-- ============================================================
