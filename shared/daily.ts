// Daily puzzle selection, shared by the browser and the scoreboard API so both pick the same prompts.
import { PROMPTS } from "./prompts";
import type { Prompt, Theme } from "./types";

export const ROUNDS = 7;
export const ROUND_SECONDS = 25;
export const MAX_SCORE = ROUNDS * 100;

export type Mode = "cyber" | "software" | "combined";
export const MODE_KEYS: readonly Mode[] = ["cyber", "software", "combined"];

export const MODES: Record<Mode, { label: string; themes: Theme[] }> = {
  cyber: { label: "Cybersecurity", themes: ["cyber"] },
  software: { label: "Software Engineering", themes: ["software"] },
  combined: { label: "Combined", themes: ["cyber", "software"] }
};

/** Day 1 of the daily. Day keys are the player's local calendar date, YYYY-MM-DD. */
const LAUNCH_DAY = "2026-12-13";

export function isMode(value: unknown): value is Mode {
  return typeof value === "string" && (MODE_KEYS as readonly string[]).includes(value);
}

export function isDayKey(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

/** Local calendar date as YYYY-MM-DD. */
export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** UTC calendar date as YYYY-MM-DD (what the server sees). */
export function utcDayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

/** Whole days from a to b (both YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
}

export function addDays(day: string, n: number): string {
  return utcDayKey(new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000));
}

export function puzzleNumber(day: string = todayKey()): number {
  return daysBetween(LAUNCH_DAY, day) + 1;
}

// ---------- seeded randomness (same daily set for everyone) ----------
function hashString(s: string): number {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: readonly T[], rand: () => number = Math.random): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Combined mode alternates themes, starting with cyber: C S C S C S C. */
export function pickPrompts(mode: Mode, rand: () => number): Prompt[] {
  const themes = MODES[mode].themes;
  const pools = new Map(themes.map(t => [t, shuffle(PROMPTS.filter(p => p.theme === t), rand)]));
  const picked: Prompt[] = [];
  for (let i = 0; picked.length < ROUNDS; i++) {
    const next = pools.get(themes[i % themes.length]!)!.shift();
    if (next) picked.push(next);
    if (themes.every(t => pools.get(t)!.length === 0)) break;
  }
  return picked;
}

/** The prompts of a given day's daily. */
export function dailyPrompts(mode: Mode, day: string): Prompt[] {
  return pickPrompts(mode, mulberry32(hashString(`${day}|${mode}`)));
}
