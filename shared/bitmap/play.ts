// A picture as a puzzle, and the hint that gets you moving again. No React, no storage.
import { cluesFor, CROSSED, FILLED, nextStep, UNKNOWN, type Cell, type Clues, type Step } from "./logic";
import type { Picture } from "./types";

export interface Puzzle {
  size: number;
  /** True is filled. */
  solution: boolean[];
  clues: Clues;
}

export function puzzleOf(picture: Picture): Puzzle {
  const size = picture.rows.length;
  const solution = [...picture.rows.join("")].map(c => c !== ".");
  return { size, solution, clues: cluesFor(solution, size) };
}

export const blank = (size: number): Cell[] => Array<Cell>(size * size).fill(UNKNOWN);

export type Hint =
  | { kind: "fix"; cells: Cell[]; squares: number[] }
  | { kind: "step"; cells: Cell[]; squares: number[]; step: Step };

/** Clears wrong squares if there are any; otherwise fills in what the easiest line gives away. */
export function hint({ size, solution, clues }: Puzzle, cells: readonly Cell[]): Hint | null {
  const wrong = cells.flatMap((c, i) => (c !== UNKNOWN && (c === FILLED) !== solution[i] ? [i] : []));
  const next = cells.slice();
  if (wrong.length) {
    for (const i of wrong) next[i] = UNKNOWN;
    return { kind: "fix", cells: next, squares: wrong };
  }
  const step = nextStep(cells, clues, size);
  if (!step) return null;
  for (const { square, value } of step.found) next[square] = value;
  return { kind: "step", cells: next, squares: step.found.map(f => f.square), step };
}

/**
 * The squares a stroke covers: a straight line from where it began towards the pointer, along the longer side.
 */
export function strokeSquares(from: number, to: number, size: number): number[] {
  const [x0, y0, x1, y1] = [from % size, Math.floor(from / size), to % size, Math.floor(to / size)];
  const flat = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
  const [a, b] = flat ? [x0, x1] : [y0, y1];
  const dir = Math.sign(b - a);
  return Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => (flat ? y0 * size + a + i * dir : (a + i * dir) * size + x0));
}

/**
 * Paints a stroke. The first square decides what it does: starting on a square that already has this mark
 * erases, otherwise it draws. Either way it leaves squares alone that differ from the first one, so filling
 * a row never wipes out your crosses.
 */
export function paint(cells: readonly Cell[], squares: readonly number[], tool: typeof FILLED | typeof CROSSED): Cell[] {
  const first = cells[squares[0]!]!;
  const value: Cell = first === tool ? UNKNOWN : tool;
  const next = cells.slice();
  for (const i of squares) if (cells[i] === first) next[i] = value;
  return next;
}
