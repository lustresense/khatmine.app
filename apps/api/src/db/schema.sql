CREATE TABLE IF NOT EXISTS users_progress (
  account_id TEXT PRIMARY KEY,
  version INT,
  profile_data JSONB,
  progress_data JSONB,
  updated_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS sync_requests (
  account_id TEXT,
  request_id TEXT,
  result_snapshot JSONB,
  created_at TIMESTAMPTZ,
  PRIMARY KEY (account_id, request_id)
);
