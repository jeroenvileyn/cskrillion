// Server-side scoring for every game: turns what a player did into points the scoreboard can trust.
import { isMode as isEdgeCaseMode } from "./edge-case/daily";
import { scoreDaily as scoreEdgeCase, squares as edgeCaseSquares } from "./edge-case/scoring";
import type { GameId } from "./games";
import { isMode as isSpotMode } from "./spot-the-bug/daily";
import { scoreDaily as scoreSpot } from "./spot-the-bug/scoring";

export interface Scored {
  points: number;
  squares: string;
  /** Zero-Days found (Edge Case) or bugs found on the first try (Spot the Bug). */
  highlights: number;
  /** Normalised answers, kept for moderation. */
  stored: unknown;
}

/** Returns null when the answers don't fit the game's format. */
export function scoreSubmission(game: GameId, mode: string, day: string, answers: unknown): Scored | null {
  if (game === "edge-case") {
    if (!isEdgeCaseMode(mode) || !Array.isArray(answers)) return null;
    if (answers.some(a => a !== null && typeof a !== "string")) return null;
    const rounds = scoreEdgeCase(mode, day, answers as (string | null)[]);
    if (!rounds) return null;
    return {
      points: rounds.reduce((s, r) => s + r.points, 0),
      squares: edgeCaseSquares(rounds),
      highlights: rounds.filter(r => r.tier === "zero").length,
      stored: rounds.map(r => r.answer)
    };
  }
  if (game === "spot-the-bug") {
    if (!isSpotMode(mode)) return null;
    const rounds = scoreSpot(mode, day, answers);
    if (!rounds) return null;
    return {
      points: rounds.reduce((s, r) => s + r.points, 0),
      squares: rounds.map(r => r.square).join(""),
      highlights: rounds.filter(r => r.tries === 1).length,
      stored: rounds.map(r => r.clicks)
    };
  }
  return null;
}
