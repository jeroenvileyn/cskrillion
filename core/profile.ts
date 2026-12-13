// The player's identity and history across every game, all kept in this browser's localStorage.
// Every game is served from the same site, so they share one nickname and one daily streak.
import type { SubmitScoreResponse } from "../shared/api";
import { addDays, todayKey } from "../shared/daily";
import type { GameId } from "../shared/games";

const KEY = {
  client: "arcade:client",
  nickname: "arcade:nickname",
  history: "arcade:history",
  submitted: "arcade:submitted"
};

/** Moves Edge Case data saved before the arcade existed (keys starting with "edgecase:"). */
function migrate(): void {
  try {
    if (localStorage.getItem(KEY.client) || !localStorage.getItem("edgecase:client")) return;
    for (const k of ["client", "nickname"] as const) {
      const v = localStorage.getItem(`edgecase:${k}`);
      if (v) localStorage.setItem(KEY[k], v);
    }
    for (const k of ["history", "submitted"] as const) {
      const old = JSON.parse(localStorage.getItem(`edgecase:${k}`) ?? "{}") as Record<string, Record<string, unknown>>;
      const moved = Object.fromEntries(Object.entries(old).map(([key, v]) => [`edge-case|${key}`, { game: "edge-case", ...v }]));
      localStorage.setItem(KEY[k], JSON.stringify(moved));
    }
  } catch {
    /* storage blocked or corrupt: start fresh */
  }
}
migrate();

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

function uuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Random id that ties this browser to its nickname on the scoreboard. Never shown to anyone. */
export function clientId(): string {
  let id = read<string | null>(KEY.client, null);
  if (!id) {
    id = uuid();
    write(KEY.client, id);
  }
  return id;
}

export function getNickname(): string | null {
  return read<string | null>(KEY.nickname, null);
}

export function setNickname(nickname: string): void {
  write(KEY.nickname, nickname);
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
  const history = read<History>(KEY.history, {});
  history[recordKey(record)] = record;
  write(KEY.history, history);
}

export function dailyRecords(game?: GameId): DailyRecord[] {
  return Object.values(read<History>(KEY.history, {})).filter(r => !game || (r.game ?? "edge-case") === game);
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

// ---------- scoreboard submissions ----------
type Submitted = Record<string, SubmitScoreResponse & { nickname: string }>;

export interface DailyRef {
  game: GameId;
  day: string;
  mode: string;
}

export function getSubmission(ref: DailyRef): (SubmitScoreResponse & { nickname: string }) | null {
  return read<Submitted>(KEY.submitted, {})[recordKey(ref)] ?? null;
}

export function saveSubmission(ref: DailyRef, result: SubmitScoreResponse, nickname: string): void {
  const all = read<Submitted>(KEY.submitted, {});
  all[recordKey(ref)] = { ...result, nickname };
  // Keep the last 60 entries; older ones are only of historical interest.
  const keys = Object.keys(all).sort((a, b) => a.split("|")[1]!.localeCompare(b.split("|")[1]!));
  for (const k of keys.slice(0, Math.max(0, keys.length - 60))) delete all[k];
  write(KEY.submitted, all);
}
