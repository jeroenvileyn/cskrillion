// Edge Case daily selection: which prompts each mode plays on a given day.
import { cyclePick, daysBetween, puzzleNumber as dayNumber, shuffle } from "../daily";
import { GAMES } from "../games";
import { PROMPTS } from "./prompts";
import type { Prompt, Theme } from "./types";

export { addDays, isDayKey, shuffle, todayKey, utcDayKey } from "../daily";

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

export function isMode(value: unknown): value is Mode {
  return typeof value === "string" && (MODE_KEYS as readonly string[]).includes(value);
}

export function puzzleNumber(day?: string): number {
  return dayNumber(GAMES["edge-case"].launchDay, day);
}

/** Combined mode alternates themes, starting with cyber: C S C S C S C. */
function interleave(byTheme: Prompt[][]): Prompt[] {
  const picked: Prompt[] = [];
  for (let i = 0; picked.length < ROUNDS && byTheme.some(list => list.length); i++) {
    const next = byTheme[i % byTheme.length]!.shift();
    if (next) picked.push(next);
  }
  return picked;
}

/** A random set of prompts, for practice games. */
export function pickPrompts(mode: Mode, rand: () => number): Prompt[] {
  const themes = MODES[mode].themes;
  return interleave(themes.map(t => shuffle(PROMPTS.filter(p => p.theme === t), rand)));
}

/**
 * The prompts of a given day's daily. Each mode walks through its theme pools so that no prompt
 * comes back until every prompt of that theme has had its turn.
 */
export function dailyPrompts(mode: Mode, day: string): Prompt[] {
  const index = Math.max(0, daysBetween(GAMES["edge-case"].launchDay, day));
  const pool = (theme: Theme) => PROMPTS.filter(p => p.theme === theme);
  if (mode !== "combined") return cyclePick(pool(mode), ROUNDS, index, mode);
  const cyber = cyclePick(pool("cyber"), Math.ceil(ROUNDS / 2), index, "combined-cyber");
  const software = cyclePick(pool("software"), Math.floor(ROUNDS / 2), index, "combined-software");
  return interleave([cyber, software]);
}
