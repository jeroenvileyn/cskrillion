// One game of Firewall as plain data: the packets sent, the hints used and the predictions. No React, no storage.
import { HELP_COST, MAX_SCORE, MIN_SCORE } from "../help";
import { fitting, rulesOf, type Mode } from "./rules";
import { testPackets, TESTS, type Puzzle } from "./puzzle";

export { HELP_COST, MAX_SCORE } from "../help";

/** Packets that cost nothing: enough to be sure of the rule if you choose them well. */
export const FREE_PROBES: Record<Mode, number> = { home: 6, office: 10, bank: 14 };
/** Points off for every packet after that. */
export const PROBE_COST = 5;
/** What's left of the points after 0 to 5 right predictions. Coin flips get two or three right. */
const PAYOUT = [0.1, 0.1, 0.1, 0.3, 0.6, 1];

/** 1 means the player expects it to be blocked. */
export type Guess = 0 | 1 | null;

export interface Play {
  puzzle: Puzzle;
  /** Packets sent, in order. The two examples aren't in here. */
  probes: number[];
  hints: number;
  /** Null as long as the player is still sending packets: there's no way back from predicting. */
  guesses: Guess[] | null;
  /** The predictions are final. */
  locked: boolean;
}

export const newPlay = (puzzle: Puzzle): Play => ({ puzzle, probes: [], hints: 0, guesses: null, locked: false });

/** Every packet the player knows the outcome of. */
export const seenBy = (play: Play) => [...play.puzzle.examples, ...play.probes];

export function send(play: Play, id: number): Play {
  return play.guesses || seenBy(play).includes(id) ? play : { ...play, probes: [...play.probes, id] };
}

export const takeHint = (play: Play): Play =>
  play.guesses || play.hints >= play.puzzle.rule.hints.length ? play : { ...play, hints: play.hints + 1 };

export const startPredicting = (play: Play): Play => (play.guesses ? play : { ...play, guesses: Array<Guess>(TESTS).fill(null) });

export function predict(play: Play, index: number, guess: 0 | 1): Play {
  return !play.guesses || play.locked ? play : { ...play, guesses: play.guesses.map((g, i) => (i === index ? guess : g)) };
}

export const lockIn = (play: Play): Play => (play.guesses?.every(g => g !== null) ? { ...play, locked: true } : play);

export const testsOf = (play: Play) => testPackets(play.puzzle, play.probes);
export const isDone = (play: Play) => play.locked;

/** How many rules agree with everything the player has seen. 1 means the rule is proven. */
export const rulesLeft = (play: Play) => fitting(rulesOf(play.puzzle.mode), play.puzzle.rule, seenBy(play)).length;

/** The points still up for grabs. */
export function pot(play: Play): number {
  const extra = Math.max(0, play.probes.length - FREE_PROBES[play.puzzle.mode]);
  return Math.max(MIN_SCORE, MAX_SCORE - extra * PROBE_COST - play.hints * HELP_COST);
}

export function verdicts(play: Play): boolean[] {
  return testsOf(play).map((id, i) => play.guesses?.[i] === play.puzzle.rule.blocks[id]);
}

export const rightCount = (play: Play) => verdicts(play).filter(Boolean).length;
export const score = (play: Play) => Math.round(pot(play) * PAYOUT[rightCount(play)]!);
export const squares = (play: Play) => verdicts(play).map(ok => (ok ? "🟩" : "🟥")).join("");
