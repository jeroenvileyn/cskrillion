// Scores a Spot the Bug daily from the clicked lines, on the browser and (to stay honest) on the server.
import { bugLines, dailySnippets, MAX_TRIES, ROUNDS, TRY_POINTS, type Mode } from "./daily";
import type { Snippet } from "./types";

export interface ScoredRound {
  snippetId: string;
  /** Lines clicked, in order, up to and including the right one. */
  clicks: number[];
  /** Try on which the bug was found (1–3), or 0 if it wasn't. */
  tries: number;
  points: number;
  square: string;
}

export const SQUARES = { 1: "🟩", 2: "🟨", 3: "🟧", 0: "🟥" } as const;

export function scoreRound(snippet: Snippet, rawClicks: readonly number[]): ScoredRound {
  const right = bugLines(snippet);
  const clicks: number[] = [];
  let tries = 0;
  for (const line of rawClicks.slice(0, MAX_TRIES)) {
    clicks.push(line);
    if (right.includes(line)) {
      tries = clicks.length;
      break;
    }
  }
  const points = tries ? TRY_POINTS[tries - 1]! : 0;
  return { snippetId: snippet.id, clicks, tries, points, square: SQUARES[tries as 0 | 1 | 2 | 3] };
}

/** `answers[i]` is the list of lines clicked in round i. Returns null if the shape is wrong. */
export function scoreDaily(mode: Mode, day: string, answers: unknown): ScoredRound[] | null {
  const snippets = dailySnippets(mode, day);
  if (!Array.isArray(answers) || answers.length !== snippets.length || snippets.length !== ROUNDS) return null;
  const valid = answers.every(a => Array.isArray(a) && a.length <= MAX_TRIES && a.every(n => Number.isInteger(n) && n >= 1 && n <= 500));
  if (!valid) return null;
  return snippets.map((s, i) => scoreRound(s, answers[i] as number[]));
}
