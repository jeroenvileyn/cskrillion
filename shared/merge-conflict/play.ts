// One game of Merge Conflict as plain data: the moves made so far and the help used. No React, no storage.
import { applyMove, isSolved, playMoves, type Board, type Move } from "./board";
import { lastGood } from "./solver";

export const MAX_SCORE = 100;
/** Points off for a hint or for going back to the last good commit. Undo and restart are free. */
export const HELP_COST = 10;
/** Finishing is always worth something. */
export const MIN_SCORE = 20;
const SQUARES = 5;

export interface Play {
  start: Board;
  moves: Move[];
  /** Hints and rollbacks used. Undoing doesn't give them back. */
  help: number;
}

export const boardsOf = (play: Play) => playMoves(play.start, play.moves);
export const currentBoard = (play: Play): Board => boardsOf(play).at(-1)!;
export const isDone = (play: Play) => isSolved(currentBoard(play));

export function move(play: Play, m: Move): Play {
  return applyMove(currentBoard(play), m) ? { ...play, moves: [...play.moves, m] } : play;
}

export const undo = (play: Play): Play => (isDone(play) ? play : { ...play, moves: play.moves.slice(0, -1) });
export const restart = (play: Play): Play => (isDone(play) ? play : { ...play, moves: [] });

/** Back to the last board that can still be finished. `undone` is how many merges that took off. */
export function rollback(play: Play): { play: Play; undone: number; next: Move } | null {
  const good = lastGood(boardsOf(play));
  const next = good?.solution[0];
  if (!good || !next) return null;
  return { play: { ...play, moves: play.moves.slice(0, good.index), help: play.help + 1 }, undone: play.moves.length - good.index, next };
}

export const score = (play: Play) => Math.max(MIN_SCORE, MAX_SCORE - play.help * HELP_COST);

/** Five squares: a yellow one for every time you needed help. */
export function squares(play: Play): string {
  const used = Math.min(play.help, SQUARES);
  return "🟩".repeat(SQUARES - used) + "🟨".repeat(used);
}
