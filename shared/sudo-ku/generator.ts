// Makes puzzles by filling a grid and then hiding switches for as long as it can still be solved step by step.
// Used by scripts/sudo-ku-puzzles.mjs.
import { shuffle } from "../daily";
import { bitsOf, clueMarks, full, peers, type Puzzle, type Size } from "./grid";
import { solve, type Skills } from "./solver";

export function fillGrid(size: Size, rand: () => number): number[] {
  const grid = Array<number>(size.n * size.n).fill(-1);
  const near = peers(size);
  const digits = Array.from({ length: size.n }, (_, i) => i);
  const fill = (): boolean => {
    let best = -1;
    let options: number[] = [];
    for (let i = 0; i < grid.length; i++) {
      if (grid[i] !== -1) continue;
      const left = digits.filter(v => !near[i]!.some(p => grid[p] === v));
      if (best === -1 || left.length < options.length) [best, options] = [i, left];
    }
    if (best === -1) return true;
    for (const v of shuffle(options, rand)) {
      grid[best] = v;
      if (fill()) return true;
    }
    grid[best] = -1;
    return false;
  };
  fill();
  return grid;
}

export interface Recipe {
  size: Size;
  /** Switches to leave showing. It stops earlier when hiding any other would make it a guess. */
  keep: number;
  /** Share of the cells that may be emptied completely, before single switches get hidden. */
  empty: number;
  skills: Skills;
}

export function makePuzzle({ size, keep, empty, skills }: Recipe, rand: () => number): Puzzle {
  const solution = fillGrid(size, rand);
  const clue = solution.map(() => full(size));
  const puzzle: Puzzle = { size, solution, clue };
  let left = clue.length * size.bits;
  const hide = (cell: number, bits: number) => {
    const before = clue[cell]!;
    const now = before & ~bits;
    if (now === before || left <= keep) return;
    clue[cell] = now;
    if (solve(size, clueMarks(puzzle), skills)) left -= before === full(size) && bits === full(size) ? size.bits : 1;
    else clue[cell] = before;
  };
  // First some whole cells, then single switches, so a board has digits, empty cells and half secrets.
  const cells = shuffle([...clue.keys()], rand);
  for (const c of cells.slice(0, Math.floor(cells.length * empty))) hide(c, full(size));
  for (const [c, b] of shuffle(cells.flatMap(c => bitsOf(size).map(b => [c, b] as const)), rand)) hide(c, b);
  return puzzle;
}
