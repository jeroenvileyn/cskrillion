// Finds out whether a board can still be finished, and how. Used for hints and for "last good commit".
// Works on plain integers and changes them in place: a big board can take tens of thousands of positions.
import { neighbours, type Board, type Move, type Tile } from "./board";

/** A tile as one integer: 0 is empty, positive a number, negative a patch (+n is -n, ×n is -TIMES - n). */
const TIMES = 1000;
const encode = (t: Tile | null) => (!t ? 0 : t.kind === "number" ? t.value : t.kind === "add" ? -t.value : -TIMES - t.value);

/** The same as `combine` in board.ts, on encoded tiles. 0 means they don't merge. */
function combine(a: number, b: number): number {
  if (a > 0 && b > 0) return a === b ? a * 2 : 0;
  if (a < 0 && b < 0) return 0;
  const [patch, n] = a < 0 ? [a, b] : [b, a];
  return patch < -TIMES ? n * (-TIMES - patch) : n - patch;
}

/**
 * A quick no for boards without patches: from there numbers only double, and the last one is the sum of all.
 * So every number has to be that sum halved some number of times.
 */
function sumRulesOut(cells: number[]): boolean {
  let sum = 0;
  for (const c of cells) {
    if (c < 0) return false;
    sum += c;
  }
  return cells.some(c => {
    if (c === 0) return false;
    const times = sum / c;
    return !Number.isInteger(times) || (times & (times - 1)) !== 0;
  });
}

function search(cells: number[], near: number[][], tiles: number, dead: Set<string>, path: Move[]): boolean {
  if (tiles === 1) return true;
  if (sumRulesOut(cells)) return false;
  const key = cells.join();
  if (dead.has(key)) return false;

  // Tiles only ever merge with neighbours, so groups with a gap between them can never come together again.
  const queue = [cells.findIndex(c => c !== 0)];
  let reached = 1 << queue[0]!;
  for (const at of queue) {
    for (const n of near[at]!) {
      if (cells[n] !== 0 && !(reached & (1 << n))) {
        reached |= 1 << n;
        queue.push(n);
      }
    }
  }

  if (queue.length === tiles) {
    // Tiles with the fewest neighbours are the first to get stranded, so try moving those first.
    const ways = (at: number) => near[at]!.reduce((sum, n) => sum + (cells[n] !== 0 ? 1 : 0), 0);
    const order = queue.map(at => ({ at, ways: ways(at) })).sort((a, b) => a.ways - b.ways || a.at - b.at);
    for (const { at: from } of order) {
      for (const to of near[from]!) {
        const a = cells[from]!;
        const b = cells[to]!;
        const made = b === 0 ? 0 : combine(a, b);
        if (made === 0) continue;
        cells[from] = 0;
        cells[to] = made;
        path.push({ from, to });
        const solved = search(cells, near, tiles - 1, dead, path);
        cells[from] = a;
        cells[to] = b;
        if (solved) return true;
        path.pop();
      }
    }
  }
  dead.add(key);
  return false;
}

/** The moves that finish the board, or null if it can't be done. `dead` may be shared between calls to save work. */
export function solve(board: Board, dead: Set<string> = new Set()): Move[] | null {
  const cells = board.cells.map(encode);
  const near = cells.map((_, i) => neighbours(board, i));
  const path: Move[] = [];
  return search(cells, near, cells.filter(Boolean).length, dead, path) ? path : null;
}

/** Index of the last board in a game that can still be finished, and how to finish it from there. */
export function lastGood(boards: readonly Board[]): { index: number; solution: Move[] } | null {
  const dead = new Set<string>();
  for (let index = boards.length - 1; index >= 0; index--) {
    const solution = solve(boards[index]!, dead);
    if (solution) return { index, solution };
  }
  return null;
}
