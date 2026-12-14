// Game state, daily persistence and sharing. Daily selection itself lives in shared/daily.ts.
import { dailyPrompts, MAX_SCORE, MODES, pickPrompts, puzzleNumber, ROUNDS, todayKey, type Mode } from "@shared/edge-case/daily";
import { tierInfo } from "@shared/edge-case/tiers";
import type { Prompt, Theme, TierKey } from "@shared/edge-case/types";

export { MODES, ROUNDS, ROUND_SECONDS, puzzleNumber, todayKey, type Mode } from "@shared/edge-case/daily";

export const THEME_LABEL: Record<Theme, string> = { cyber: "Cybersecurity", software: "Software Engineering" };

export interface RoundResult {
  promptId: string;
  /** Canonical answer name, or null on a timeout. */
  answer: string | null;
  tier: TierKey | "miss";
  points: number;
  /** Answers typed this round that weren't on the list, so the player can suggest them afterwards. */
  rejected?: string[];
  /** True while the round is being played; a reload turns it into a timeout. */
  pending?: boolean;
}

export interface GameState {
  mode: Mode;
  daily: boolean;
  /** Local date the daily belongs to (fixed when the game starts, so playing past midnight is fine). */
  day: string;
  prompts: Prompt[];
  results: RoundResult[];
}

// ---------- persistence for the daily ----------
const storeKey = (day: string, mode: Mode) => `edgecase:daily:${day}:${mode}`;

export function loadDaily(mode: Mode, day = todayKey()): RoundResult[] | null {
  try {
    const raw = localStorage.getItem(storeKey(day, mode));
    const parsed = raw ? (JSON.parse(raw) as { results?: RoundResult[] }) : null;
    return Array.isArray(parsed?.results) ? parsed.results : null;
  } catch {
    return null;
  }
}

export function saveDaily(game: GameState): void {
  if (!game.daily) return;
  try {
    localStorage.setItem(storeKey(game.day, game.mode), JSON.stringify({ results: game.results }));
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
  const day = todayKey();
  const prompts = daily ? dailyPrompts(mode, day) : pickPrompts(mode, Math.random);
  const game: GameState = { mode, daily, day, prompts, results: [] };
  if (daily) {
    // A round that was started but never finished (reload, quit) counts as a timeout.
    game.results = (loadDaily(mode, day) ?? []).map(r => (r.pending ? { ...r, pending: false, tier: "miss", points: 0 } : r));
    saveDaily(game);
  }
  return game;
}

export function isComplete(game: GameState): boolean {
  return game.results.length >= game.prompts.length && game.results.every(r => !r.pending);
}

export function totalScore(results: readonly RoundResult[]): number {
  return results.reduce((sum, r) => sum + (r.pending ? 0 : r.points), 0);
}

export function shareText(game: GameState, extra?: string): string {
  const label = MODES[game.mode].label;
  const head = game.daily ? `Edge Case #${puzzleNumber(game.day)} · ${label}` : `Edge Case (practice) · ${label}`;
  const squares = game.results.map(r => tierInfo(r.tier).emoji).join("");
  const lines = [head, squares, `${totalScore(game.results)}/${game.prompts.length * 100}`];
  if (extra) lines.push(extra);
  if (typeof location !== "undefined" && location.protocol.startsWith("http")) lines.push(location.origin + location.pathname);
  return lines.join("\n");
}

export function rankFor(ratio: number): string {
  if (ratio >= 0.9) return "Zero-Day Hunter";
  if (ratio >= 0.7) return "Principal Engineer";
  if (ratio >= 0.5) return "Senior Engineer";
  if (ratio >= 0.3) return "Junior Dev";
  if (ratio > 0) return "Intern";
  return "404: Score Not Found";
}

export { MAX_SCORE };
