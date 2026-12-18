-- Migration: 0004_indexes_and_seo.sql
-- Indexes to keep D1 rows_read minimal under high load
CREATE INDEX IF NOT EXISTS idx_editions_series_year ON tournament_editions(series_id, year DESC);
CREATE INDEX IF NOT EXISTS idx_series_game ON tournament_series(game);
CREATE INDEX IF NOT EXISTS idx_champions_game_name ON champions(game, name);
CREATE INDEX IF NOT EXISTS idx_items_game ON items(game, id);
CREATE INDEX IF NOT EXISTS idx_matches_game_status ON matches(game, status, start_time_utc DESC);
CREATE INDEX IF NOT EXISTS idx_creators_kind_name ON creators(kind, name);
