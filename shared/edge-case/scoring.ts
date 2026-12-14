// Re-scores a finished daily from the answers alone, so the scoreboard never trusts a client-sent score.
import { dailyPrompts, type Mode } from "./daily";
import { buildIndex, match } from "./matcher";
import { tierInfo } from "./tiers";
import type { TierKey } from "./types";

export interface ScoredRound {
  promptId: string;
  answer: string | null;
  tier: TierKey | "miss";
  points: number;
}

/**
 * `answers[i]` is the accepted answer for round i, or null for a timeout.
 * Only exact (non-typo) matches count here: the browser already sends the canonical answer name.
 */
export function scoreDaily(mode: Mode, day: string, answers: readonly (string | null)[]): ScoredRound[] | null {
  const prompts = dailyPrompts(mode, day);
  if (answers.length !== prompts.length) return null;
  return prompts.map((prompt, i) => {
    const text = answers[i];
    if (typeof text !== "string" || !text.trim()) return { promptId: prompt.id, answer: null, tier: "miss", points: 0 };
    const result = match(prompt, buildIndex(prompt), text.slice(0, 80));
    if (result.kind !== "match" || !result.exact) return { promptId: prompt.id, answer: null, tier: "miss", points: 0 };
    return { promptId: prompt.id, answer: result.answer.display, tier: result.answer.tier, points: tierInfo(result.answer.tier).points };
  });
}

export function squares(rounds: readonly { tier: TierKey | "miss" }[]): string {
  return rounds.map(r => tierInfo(r.tier).emoji).join("");
}
