// Spot the Bug daily selection. Days walk through the snippet pool, so nothing repeats until it's used up.
import { cyclePick, daysBetween, puzzleNumber as dayNumber } from "../daily";
import { GAMES } from "../games";
import { SNIPPETS } from "./snippets";
import type { BugKind, Snippet } from "./types";

export const ROUNDS = 5;
export const ROUND_SECONDS = 60;
export const MAX_TRIES = 3;
/** Points for finding the bug on the 1st, 2nd or 3rd try. */
export const TRY_POINTS = [100, 50, 20] as const;
export const MAX_SCORE = ROUNDS * TRY_POINTS[0];

export type Mode = "security" | "logic" | "mixed";
export const MODE_KEYS: readonly Mode[] = ["security", "logic", "mixed"];

export function isMode(value: unknown): value is Mode {
  return typeof value === "string" && (MODE_KEYS as readonly string[]).includes(value);
}

export function puzzleNumber(day?: string): number {
  return dayNumber(GAMES["spot-the-bug"].launchDay, day);
}

const pool = (kind: BugKind) => SNIPPETS.filter(s => s.kind === kind);

export function dailySnippets(mode: Mode, day: string): Snippet[] {
  const index = Math.max(0, daysBetween(GAMES["spot-the-bug"].launchDay, day));
  if (mode !== "mixed") return cyclePick(pool(mode), ROUNDS, index, mode);
  // Mixed: security, logic, security, logic, security.
  const sec = cyclePick(pool("security"), 3, index, "mixed-security");
  const log = cyclePick(pool("logic"), 2, index, "mixed-logic");
  return [sec[0], log[0], sec[1], log[1], sec[2]].filter((s): s is Snippet => !!s);
}

/** Code lines of a snippet, with surrounding blank lines and common indentation removed. */
export function codeLines(snippet: Snippet): string[] {
  const lines = snippet.code.replace(/\t/g, "    ").split("\n");
  while (lines.length && !lines[0]!.trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1]!.trim()) lines.pop();
  const indent = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^ */)![0].length));
  return lines.map(l => l.slice(indent).trimEnd());
}

/** 1-based numbers of the lines that count as finding the bug. */
export function bugLines(snippet: Snippet): number[] {
  const lines = codeLines(snippet);
  const marks = Array.isArray(snippet.bug) ? snippet.bug : [snippet.bug];
  return marks.map(mark => lines.findIndex(l => l.includes(mark)) + 1).filter(n => n > 0);
}
