// One Spot the Bug run: which snippets, what was clicked, and saving the daily so it can't be replayed.
import { shuffle, todayKey } from "@shared/daily";
import { modeLabel } from "@shared/games";
import { dailySnippets, MAX_TRIES, puzzleNumber, ROUNDS, type Mode } from "@shared/spot-the-bug/daily";
import { scoreRound, SQUARES, type ScoredRound } from "@shared/spot-the-bug/scoring";
import { SNIPPETS } from "@shared/spot-the-bug/snippets";
import type { Snippet } from "@shared/spot-the-bug/types";

export interface RoundState {
  clicks: number[];
  /** Set once the round is over: found, out of tries, or out of time. */
  done: boolean;
}

export interface GameState {
  mode: Mode;
  daily: boolean;
  day: string;
  snippets: Snippet[];
  rounds: RoundState[];
}

const storeKey = (day: string, mode: Mode) => `spotbug:daily:${day}:${mode}`;

function loadRounds(mode: Mode, day: string): RoundState[] | null {
  try {
    const raw = localStorage.getItem(storeKey(day, mode));
    const parsed = raw ? (JSON.parse(raw) as { rounds?: RoundState[] }) : null;
    return Array.isArray(parsed?.rounds) ? parsed.rounds : null;
  } catch {
    return null;
  }
}

export function saveGame(game: GameState): void {
  if (!game.daily) return;
  try {
    localStorage.setItem(storeKey(game.day, game.mode), JSON.stringify({ rounds: game.rounds }));
  } catch {
    /* storage blocked: the game still works, it just won't resume */
  }
}

/** Today's daily as saved, without starting or changing it (for the home page). */
export function peekDaily(mode: Mode, day = todayKey()): { snippets: Snippet[]; rounds: RoundState[] } {
  return { snippets: dailySnippets(mode, day), rounds: loadRounds(mode, day) ?? [] };
}

export function dailyStatus(mode: Mode, day = todayKey()): "new" | "started" | "done" {
  const rounds = loadRounds(mode, day);
  if (!rounds?.length) return "new";
  return rounds.length >= ROUNDS && rounds.every(r => r.done) ? "done" : "started";
}

export function newGame(mode: Mode, daily: boolean): GameState {
  const day = todayKey();
  if (!daily) {
    const pool = mode === "mixed" ? SNIPPETS : SNIPPETS.filter(s => s.kind === mode);
    return { mode, daily, day, snippets: shuffle(pool).slice(0, ROUNDS), rounds: [] };
  }
  // A snippet that was open when the page was closed counts as over: no peeking, then coming back.
  const rounds = (loadRounds(mode, day) ?? []).map(r => ({ clicks: r.clicks.slice(0, MAX_TRIES), done: true }));
  const game = { mode, daily, day, snippets: dailySnippets(mode, day), rounds };
  saveGame(game);
  return game;
}

export function scored(game: GameState): ScoredRound[] {
  return game.rounds.map((r, i) => scoreRound(game.snippets[i]!, r.clicks));
}

export function isComplete(game: GameState): boolean {
  return game.rounds.length >= game.snippets.length && game.rounds.every(r => r.done);
}

export function totalScore(game: GameState): number {
  return scored(game).reduce((sum, r, i) => sum + (game.rounds[i]!.done ? r.points : 0), 0);
}

export function shareText(game: GameState, extra?: string): string {
  const label = modeLabel("spot-the-bug", game.mode);
  const head = game.daily ? `Spot the Bug #${puzzleNumber(game.day)} · ${label}` : `Spot the Bug (practice) · ${label}`;
  const rounds = scored(game);
  const lines = [head, rounds.map(r => r.square).join(""), `${totalScore(game)}/${game.snippets.length * 100}`];
  if (extra) lines.push(extra);
  if (typeof location !== "undefined" && location.protocol.startsWith("http")) lines.push(location.origin + location.pathname);
  return lines.join("\n");
}

export function rankFor(ratio: number): string {
  if (ratio >= 0.95) return "Human Static Analyzer";
  if (ratio >= 0.75) return "Code Reviewer from Hell";
  if (ratio >= 0.5) return "Bug Bounty Regular";
  if (ratio >= 0.25) return "Works On My Machine";
  if (ratio > 0) return "LGTM 👍";
  return "Segmentation fault (core dumped)";
}

export { SQUARES };

/** Colour per mode, and per result: found on the 1st, 2nd or 3rd try, or missed (0). */
export const MODE_TONE: Record<Mode, string> = { security: "cyber", logic: "software", mixed: "root" };
export const TRY_TONE = { 1: "try1", 2: "try2", 3: "try3", 0: "try0" } as const;
export const toneFor = (tries: number) => TRY_TONE[tries as 0 | 1 | 2 | 3];

export const TRY_LABEL = { 1: "First try", 2: "Second try", 3: "Third try", 0: "Escaped" } as const;

export const LANG_LABEL: Record<Snippet["lang"], string> = {
  python: "Python", javascript: "JavaScript", typescript: "TypeScript", c: "C", go: "Go", java: "Java",
  php: "PHP", sql: "SQL", bash: "Bash", rust: "Rust", csharp: "C#"
};

export const LANG_EXT: Record<Snippet["lang"], string> = {
  python: "py", javascript: "js", typescript: "ts", c: "c", go: "go", java: "java",
  php: "php", sql: "sql", bash: "sh", rust: "rs", csharp: "cs"
};

export function prefersStill(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
