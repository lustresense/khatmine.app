-- ============================================================================
-- KHATMINE POSTGRESQL SCHEMA
-- Replaces legacy Google Sheets (UsersProfile, UsersProgress, StoreCatalog, RateLimitLog)
-- ============================================================================

CREATE TABLE IF NOT EXISTS users_profile (
  email VARCHAR(255) PRIMARY KEY,
  uid VARCHAR(128),
  display_name VARCHAR(100) NOT NULL DEFAULT '',
  kitab_name VARCHAR(120) NOT NULL DEFAULT 'Al-Qur''an',
  total_pages INTEGER NOT NULL DEFAULT 604 CHECK (total_pages >= 1 AND total_pages <= 5000),
  current_page INTEGER NOT NULL DEFAULT 0 CHECK (current_page >= 0 AND current_page <= 5000),
  target_mode VARCHAR(16) NOT NULL DEFAULT 'days' CHECK (target_mode IN ('days', 'range')),
  target_days INTEGER,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  profile_type VARCHAR(32) NOT NULL DEFAULT 'santri',
  custom_slots JSONB NOT NULL DEFAULT '[]'::jsonb,
  plan_result JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users_progress (
  email VARCHAR(255) PRIMARY KEY REFERENCES users_profile(email) ON DELETE CASCADE,
  last_sync TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  current_page INTEGER NOT NULL DEFAULT 0 CHECK (current_page >= 0 AND current_page <= 5000),
  checklist_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  streak_days INTEGER NOT NULL DEFAULT 0 CHECK (streak_days >= 0),
  last_read_date VARCHAR(32) NOT NULL DEFAULT '',
  cart_json JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS store_catalog (
  id VARCHAR(32) PRIMARY KEY,
  category VARCHAR(32) NOT NULL CHECK (category IN ('mushaf', 'tafsir', 'acc')),
  art_type VARCHAR(32) NOT NULL CHECK (art_type IN ('book', 'tajwid', 'pocket', 'set', 'thick', 'rehal', 'bookmark')),
  color VARCHAR(16),
  price INTEGER NOT NULL CHECK (price >= 0),
  badge_id VARCHAR(64),
  badge_en VARCHAR(64),
  name VARCHAR(160) NOT NULL,
  desc_id TEXT NOT NULL,
  desc_en TEXT NOT NULL,
  affiliate_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS demo_orders (
  order_no VARCHAR(32) PRIMARY KEY,
  email VARCHAR(255),
  items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_price INTEGER NOT NULL CHECK (total_price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rate_limit_log (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  action VARCHAR(64) NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rate_limit_email_created
  ON rate_limit_log (email, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_store_catalog_active_order
  ON store_catalog (is_active, sort_order ASC);
