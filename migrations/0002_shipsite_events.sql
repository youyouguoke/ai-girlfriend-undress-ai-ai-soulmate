-- Visitor measurement. No DELETE trigger: a 90-day purge needs separate owner consent.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  sid TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS shipsite_events_name_time_idx ON shipsite_events (name, occurred_at);
CREATE INDEX IF NOT EXISTS shipsite_events_sid_idx ON shipsite_events (sid, occurred_at);
