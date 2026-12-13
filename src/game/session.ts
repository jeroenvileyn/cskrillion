// Pure game logic: daily seeding, prompt selection, persistence, sharing.
import { PROMPTS } from "../../shared/prompts";
import { tierInfo } from "../../shared/tiers";
import type { Prompt, Theme, TierKey } from "../../shared/types";

export const ROUNDS = 7;
export const ROUND_SECONDS = 25;
const LAUNCH_DATE = new Date(2026, 11, 13); // Daily #1

export type Mode = "cyber" | "software" | "combined";

export const MODES: Record<Mode, { label: string; themes: Theme[] }> = {
  cyber: { label: "Cybersecurity", themes: ["cyber"] },
  software: { label: "Software Engineering", themes: ["software"] },
  combined: { label: "Combined", themes: ["cyber", "software"] }
};

export const THEME_LABEL: Record<Theme, string> = { cyber: "Cybersecurity", software: "Software Engineering" };

export interface RoundResult {
  promptId: string;
  /** Canonical answer name, or null on a timeout. */
  answer: string | null;
  tier: TierKey | "miss";
  points: number;
  /** True while the round is being played; a reload turns it into a timeout. */
  pending?: boolean;
}

export interface GameState {
  mode: Mode;
  daily: boolean;
  prompts: Prompt[];
  results: RoundResult[];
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

function mulberry32(seed: number): () => number {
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

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function puzzleNumber(d = new Date()): number {
  const day = new Date(d); day.setHours(0, 0, 0, 0);
  return Math.round((day.getTime() - LAUNCH_DATE.getTime()) / 86400000) + 1;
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

// ---------- persistence for the daily ----------
const storeKey = (mode: Mode) => `edgecase:daily:${todayKey()}:${mode}`;

export function loadDaily(mode: Mode): RoundResult[] | null {
  try {
    const raw = localStorage.getItem(storeKey(mode));
    const parsed = raw ? (JSON.parse(raw) as { results?: RoundResult[] }) : null;
    return Array.isArray(parsed?.results) ? parsed.results : null;
  } catch {
    return null;
  }
}

export function saveDaily(game: GameState): void {
  if (!game.daily) return;
  try {
    localStorage.setItem(storeKey(game.mode), JSON.stringify({ results: game.results }));
  } catch {
    /* storage full or blocked: the game still works, it just won't resume */
  }
}

export function dailyStatus(mode: Mode): "new" | "started" | "done" {
  const results = loadDaily(mode);
  if (!results?.length) return "new";
  return results.length >= ROUNDS && results.every(r => !r.pending) ? "done" : "started";
}

export function newGame(mode: Mode, daily: boolean): GameState {
  const rand = daily ? mulberry32(hashString(`${todayKey()}|${mode}`)) : Math.random;
  const game: GameState = { mode, daily, prompts: pickPrompts(mode, rand), results: [] };
  if (daily) {
    // A round that was started but never finished (reload, quit) counts as a timeout.
    game.results = (loadDaily(mode) ?? []).map(r => (r.pending ? { ...r, pending: false, tier: "miss", points: 0 } : r));
    saveDaily(game);
  }
  return game;
}

export function totalScore(results: readonly RoundResult[]): number {
  return results.reduce((sum, r) => sum + (r.pending ? 0 : r.points), 0);
}

export function shareText(game: GameState): string {
  const label = MODES[game.mode].label;
  const head = game.daily ? `Edge Case #${puzzleNumber()} · ${label}` : `Edge Case (practice) · ${label}`;
  const squares = game.results.map(r => tierInfo(r.tier).emoji).join("");
  return `${head}\n${squares}\n${totalScore(game.results)}/${game.prompts.length * 100}`;
}

export function rankFor(ratio: number): string {
  if (ratio >= 0.9) return "Zero-Day Hunter";
  if (ratio >= 0.7) return "Principal Engineer";
  if (ratio >= 0.5) return "Senior Engineer";
  if (ratio >= 0.3) return "Junior Dev";
  if (ratio > 0) return "Intern";
  return "404: Score Not Found";
}
