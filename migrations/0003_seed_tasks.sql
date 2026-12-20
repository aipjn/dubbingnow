-- Persistent history for Seed Audio tasks (Translate Video, Split Stems, Remove Music, AI Voiceover).
CREATE TABLE IF NOT EXISTS seed_tasks(
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL REFERENCES accounts(id),
  workflow TEXT NOT NULL,
  filename TEXT NOT NULL,
  target_language TEXT,
  ticket TEXT NOT NULL,
  credits INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS seed_tasks_owner ON seed_tasks(owner, created);
