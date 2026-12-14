// Edge Case daily selection, shared by the browser and the scoreboard API so both pick the same prompts.
import { puzzleNumber as dayNumber, seeded, shuffle } from "../daily";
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
  return pickPrompts(mode, seeded(`${day}|${mode}`));
}
