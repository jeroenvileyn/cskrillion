export type Theme = "cyber" | "software";

export type TierKey = "zero" | "root" | "senior" | "junior" | "copy" | "hello";

export interface Prompt {
  id: string;
  theme: Theme;
  prompt: string;
  /** Filler words ignored when matching, e.g. "sort" in "bubble sort". */
  strip?: string[];
  /** Each entry is "Display name|alias|alias". `zero` is a single entry. */
  tiers: { zero: string } & Record<Exclude<TierKey, "zero">, string[]>;
}

export interface Answer {
  display: string;
  names: string[];
  tier: TierKey;
}
