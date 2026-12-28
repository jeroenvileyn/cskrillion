// One game of Race Condition as plain data: the turns taken so far and the help used. No React, no storage.
import { helpScore, helpSquares } from "../help";
import { isFinished, isSolved, run, step, type Puzzle, type State } from "./rules";
import { lastGood } from "./solver";

export { HELP_COST, MAX_SCORE } from "../help";

export interface Play {
  puzzle: Puzzle;
  /** Which thread had each turn. */
  order: number[];
  /** Hints and rollbacks used. Rewinding doesn't give them back. */
  help: number;
}

export const statesOf = (play: Play): State[] => run(play.puzzle, play.order);
export const currentState = (play: Play): State => statesOf(play).at(-1)!;
export const isDone = (play: Play) => isSolved(play.puzzle, currentState(play));
/** Every program has finished, but not everyone is home. */
export const isLost = (play: Play) => isFinished(play.puzzle, currentState(play)) && !isDone(play);

export function take(play: Play, thread: number): Play {
  return step(play.puzzle, currentState(play), thread) ? { ...play, order: [...play.order, thread] } : play;
}

/** Back to just after turn number `turns`. Always free. */
export const rewind = (play: Play, turns: number): Play =>
  isDone(play) ? play : { ...play, order: play.order.slice(0, Math.max(0, turns)) };

/** Back to the last moment it could still be solved. `undone` is how many turns that took off. */
export function rollback(play: Play): { play: Play; undone: number; next: number } | null {
  const good = lastGood(play.puzzle, play.order);
  const next = good?.solution[0];
  if (!good || next === undefined) return null;
  return { play: { ...play, order: play.order.slice(0, good.index), help: play.help + 1 }, undone: play.order.length - good.index, next };
}

export const score = (play: Play) => helpScore(play.help);
export const squares = (play: Play) => helpSquares(play.help);
