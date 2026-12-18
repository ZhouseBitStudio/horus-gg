CREATE TABLE IF NOT EXISTS banned_emails (
  email TEXT PRIMARY KEY,
  reason TEXT NOT NULL DEFAULT '',
  banned_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_creators (
  id TEXT PRIMARY KEY,
  data_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_champions (
  id TEXT PRIMARY KEY,
  game TEXT NOT NULL,
  data_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
