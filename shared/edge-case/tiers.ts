import type { TierKey } from "./types";

export interface TierInfo {
  key: TierKey | "miss";
  name: string;
  points: number;
  emoji: string;
  blurb: string;
}

/** Rarest first. */
export const TIERS: readonly TierInfo[] = [
  { key: "zero",   name: "Zero-Day",    points: 100, emoji: "🟥", blurb: "The one hand-picked answer. Nobody saw that coming." },
  { key: "root",   name: "Root Access", points: 85,  emoji: "🟪", blurb: "A true deep cut." },
  { key: "senior", name: "Senior",      points: 60,  emoji: "🟦", blurb: "Rare. You've been around." },
  { key: "junior", name: "Junior",      points: 30,  emoji: "🟩", blurb: "Solid, but plenty of people said it." },
  { key: "copy",   name: "Copy-Paste",  points: 15,  emoji: "🟨", blurb: "Thought you were clever? So did everyone else." },
  { key: "hello",  name: "Hello World", points: 10,  emoji: "⬜", blurb: "The first thing everyone types." }
];

export const MISS: TierInfo = { key: "miss", name: "Timeout", points: 0, emoji: "⬛", blurb: "No accepted answer in time." };

export const TIER_KEYS = TIERS.map(t => t.key as TierKey);

export function tierInfo(key: TierKey | "miss"): TierInfo {
  return TIERS.find(t => t.key === key) ?? MISS;
}
