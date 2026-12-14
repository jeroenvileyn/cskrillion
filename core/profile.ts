// The player's history across every game, kept in this browser's localStorage.
// Every game is served from the same site, so they share one daily streak.
import { addDays, todayKey } from "../shared/daily";
import type { GameId } from "../shared/games";

const HISTORY = "arcade:history";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked: nothing to do */
  }
}

// ---------- history & stats ----------
export interface DailyRecord {
  game: GameId;
  day: string;
  mode: string;
  points: number;
  squares: string;
  /** Zero-Days (Edge Case) or bugs found on the first try (Spot the Bug). */
  highlights: number;
}

type History = Record<string, DailyRecord>;

const recordKey = (r: { game: GameId; day: string; mode: string }) => `${r.game}|${r.day}|${r.mode}`;

/** Stores a finished daily. Safe to call more than once. */
export function recordDaily(record: DailyRecord): void {
  const history = read<History>(HISTORY, {});
  history[recordKey(record)] = record;
  write(HISTORY, history);
}

export function dailyRecords(game?: GameId): DailyRecord[] {
  return Object.values(read<History>(HISTORY, {})).filter(r => !game || (r.game ?? "edge-case") === game);
}

export interface Stats {
  games: number;
  average: number;
  best: number;
  highlights: number;
  /** Consecutive days, up to today (or yesterday, if today isn't played yet), with at least one daily finished. */
  streak: number;
  bestStreak: number;
  playedToday: boolean;
}

/** Stats for one game; the streak counts days with at least one daily of any game unless `game` is given. */
export function stats(game?: GameId, today = todayKey()): Stats {
  const records = dailyRecords(game);
  const days = new Set(records.map(r => r.day));

  let bestStreak = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of [...days].sort()) {
    run = prev && addDays(prev, 1) === day ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    prev = day;
  }

  let streak = 0;
  let cursor = days.has(today) ? today : addDays(today, -1);
  while (days.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }

  const total = records.reduce((s, r) => s + r.points, 0);
  return {
    games: records.length,
    average: records.length ? Math.round(total / records.length) : 0,
    best: records.reduce((m, r) => Math.max(m, r.points), 0),
    highlights: records.reduce((s, r) => s + (r.highlights ?? (r as { zeroDays?: number }).zeroDays ?? 0), 0),
    streak,
    bestStreak,
    playedToday: days.has(today)
  };
}
