-- Scoreboard schema (Cloudflare D1 / SQLite). Apply with: npm run db:init (local) or npm run db:init:remote.

CREATE TABLE IF NOT EXISTS players (
  client_id    TEXT PRIMARY KEY,         -- random id from the player's browser, never shown publicly
  nickname     TEXT NOT NULL,
  nickname_key TEXT NOT NULL UNIQUE,     -- lowercase letters/digits only, so "Neo" and "n.e.o" collide
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS scores (
  game       TEXT NOT NULL,              -- edge-case | spot-the-bug (shared/games.ts)
  day        TEXT NOT NULL,              -- player's local date of the daily, YYYY-MM-DD
  mode       TEXT NOT NULL,              -- the game's mode, e.g. cyber or security
  client_id  TEXT NOT NULL REFERENCES players(client_id) ON DELETE CASCADE,
  points     INTEGER NOT NULL,           -- recomputed on the server from the answers
  squares    TEXT NOT NULL,              -- emoji summary, one per round
  highlights INTEGER NOT NULL,           -- Zero-Days found / bugs found on the first try
  answers    TEXT NOT NULL,              -- JSON of what the player did, kept for moderation
  created_at INTEGER NOT NULL,
  PRIMARY KEY (game, day, mode, client_id)
);

CREATE INDEX IF NOT EXISTS scores_daily ON scores (game, day, mode, points DESC, created_at);
CREATE INDEX IF NOT EXISTS scores_player ON scores (game, mode, client_id);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket     TEXT PRIMARY KEY,           -- hashed IP + hour
  count      INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
