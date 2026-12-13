// The player's identity and history, all kept in this browser's localStorage.
import { addDays, todayKey, type Mode } from "../../shared/daily";
import { tierInfo } from "../../shared/tiers";
import type { SubmitScoreResponse } from "../../shared/api";
import { isComplete, totalScore, type GameState } from "./session";

const KEY = {
  client: "edgecase:client",
  nickname: "edgecase:nickname",
  history: "edgecase:history",
  submitted: "edgecase:submitted"
};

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
  day: string;
  mode: Mode;
  points: number;
  squares: string;
  zeroDays: number;
}

type History = Record<string, DailyRecord>;

/** Stores a finished daily. Safe to call more than once. */
export function recordDaily(game: GameState): void {
  if (!game.daily || !isComplete(game)) return;
  const history = read<History>(KEY.history, {});
  history[`${game.day}|${game.mode}`] = {
    day: game.day,
    mode: game.mode,
    points: totalScore(game.results),
    squares: game.results.map(r => tierInfo(r.tier).emoji).join(""),
    zeroDays: game.results.filter(r => r.tier === "zero").length
  };
  write(KEY.history, history);
}

export interface Stats {
  games: number;
  average: number;
  best: number;
  zeroDays: number;
  /** Consecutive days, up to today (or yesterday, if today isn't played yet), with at least one daily finished. */
  streak: number;
  bestStreak: number;
  playedToday: boolean;
}

export function stats(today = todayKey()): Stats {
  const records = Object.values(read<History>(KEY.history, {}));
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
    zeroDays: records.reduce((s, r) => s + r.zeroDays, 0),
    streak,
    bestStreak,
    playedToday: days.has(today)
  };
}

// ---------- scoreboard submissions ----------
type Submitted = Record<string, SubmitScoreResponse & { nickname: string }>;

export function getSubmission(game: GameState): (SubmitScoreResponse & { nickname: string }) | null {
  return read<Submitted>(KEY.submitted, {})[`${game.day}|${game.mode}`] ?? null;
}

export function saveSubmission(game: GameState, result: SubmitScoreResponse, nickname: string): void {
  const all = read<Submitted>(KEY.submitted, {});
  all[`${game.day}|${game.mode}`] = { ...result, nickname };
  // Keep the last 60 entries; older ones are only of historical interest.
  const keys = Object.keys(all).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 60))) delete all[k];
  write(KEY.submitted, all);
}
