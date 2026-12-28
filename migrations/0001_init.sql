CREATE TABLE IF NOT EXISTS shipsite_sessions (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  user_sub TEXT NOT NULL,
  user_email TEXT,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS shipsite_auth_identities (
  user_sub TEXT PRIMARY KEY,
  email TEXT,
  name TEXT,
  picture TEXT,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS shipsite_plans (
  client_ref TEXT PRIMARY KEY,
  tier TEXT NOT NULL,
  status TEXT NOT NULL,
  current_period_end TEXT
);

CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chat_usage (
  user_sub TEXT NOT NULL,
  month TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_sub, month)
);

CREATE TABLE IF NOT EXISTS chat_rate (
  bucket_key TEXT PRIMARY KEY,
  hits INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER NOT NULL
);
