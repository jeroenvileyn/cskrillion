// Scores a Spot the Bug round from the lines clicked.
import { bugLines, MAX_TRIES, TRY_POINTS } from "./daily";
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
