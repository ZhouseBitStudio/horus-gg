-- Migration: 0001_initial_schema.sql
-- Rollback: DROP TABLE IF EXISTS data_conflicts; DROP TABLE IF EXISTS source_health; DROP TABLE IF EXISTS matches; DROP TABLE IF EXISTS players; DROP TABLE IF EXISTS tournament_editions; DROP TABLE IF EXISTS tournament_series; DROP TABLE IF EXISTS team_aliases; DROP TABLE IF EXISTS teams;

CREATE TABLE IF NOT EXISTS teams (
  canonical_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tag TEXT,
  region TEXT,
  country TEXT,
  games_json TEXT NOT NULL DEFAULT '[]',
  founded_date TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  website TEXT,
  socials_json TEXT NOT NULL DEFAULT '{}',
  logo_url TEXT,
  logo_dark_url TEXT,
  logo_light_url TEXT,
  banner_url TEXT,
  source_name TEXT NOT NULL DEFAULT 'existing_site',
  source_url TEXT,
  verification_level TEXT NOT NULL DEFAULT 'existing_site',
  manual_override INTEGER NOT NULL DEFAULT 0,
  fetched_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS team_aliases (
  alias TEXT PRIMARY KEY,
  canonical_team_id TEXT NOT NULL,
  FOREIGN KEY (canonical_team_id) REFERENCES teams(canonical_id)
);

CREATE TABLE IF NOT EXISTS tournament_series (
  series_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_ar TEXT,
  game TEXT NOT NULL,
  region TEXT,
  description TEXT,
  description_ar TEXT,
  first_edition_year INTEGER,
  logo_url TEXT,
  source_name TEXT NOT NULL DEFAULT 'existing_site',
  source_url TEXT,
  verification_level TEXT NOT NULL DEFAULT 'existing_site',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tournament_editions (
  edition_id TEXT PRIMARY KEY,
  series_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  split TEXT,
  name TEXT NOT NULL,
  name_ar TEXT,
  location TEXT,
  start_date TEXT,
  end_date TEXT,
  champion_team_id TEXT,
  runner_up_team_id TEXT,
  final_score TEXT,
  prize_pool TEXT,
  status TEXT NOT NULL DEFAULT 'finished',
  source_name TEXT NOT NULL DEFAULT 'existing_site',
  source_url TEXT,
  verification_level TEXT NOT NULL DEFAULT 'existing_site',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (series_id) REFERENCES tournament_series(series_id)
);

CREATE TABLE IF NOT EXISTS players (
  player_id TEXT PRIMARY KEY,
  handle TEXT NOT NULL,
  real_name TEXT,
  country TEXT,
  role TEXT,
  current_team_id TEXT,
  photo_url TEXT,
  bio_ar TEXT,
  source_name TEXT NOT NULL DEFAULT 'existing_site',
  source_url TEXT,
  verification_level TEXT NOT NULL DEFAULT 'existing_site',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS matches (
  match_id TEXT PRIMARY KEY,
  edition_id TEXT,
  game TEXT NOT NULL,
  team1_id TEXT,
  team2_id TEXT,
  team1_score INTEGER,
  team2_score INTEGER,
  status TEXT NOT NULL DEFAULT 'upcoming',
  start_time_utc TEXT,
  stream_url TEXT,
  vod_url TEXT,
  source_name TEXT NOT NULL DEFAULT 'existing_site',
  source_url TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS source_health (
  source_name TEXT PRIMARY KEY,
  last_success_at TEXT,
  last_error_at TEXT,
  last_error_msg TEXT,
  error_count INTEGER NOT NULL DEFAULT 0,
  freshness_seconds INTEGER
);

CREATE TABLE IF NOT EXISTS data_conflicts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  field_name TEXT NOT NULL,
  existing_value TEXT,
  incoming_value TEXT,
  incoming_source TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
