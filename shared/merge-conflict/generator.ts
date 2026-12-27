// Makes boards by playing backwards: start with the final number and keep splitting tiles into a pair that
// merges back into it. Every board can therefore be finished.
// Only used by scripts/merge-conflict-boards.mjs, which fills boards.ts; the game itself never generates.
import { add, applyMove, legalMoves, neighbours, num, times, type Board, type Tile } from "./board";
import { solve } from "./solver";

export interface Recipe {
  cols: number;
  rows: number;
  /** Tiles at the start. Fewer than cols × rows leaves gaps. */
  tiles: number;
  /** How many +n and ×n patches. */
  patches: number;
}

type Rand = () => number;
const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;

const FINALS = [24, 32, 36, 40, 48, 56, 60, 64, 72, 80, 84, 96, 100, 112, 120, 128, 144, 160, 192, 200, 256];

/** A pair that merges into `value`, using a patch or two equal halves. */
function split(value: number, patch: boolean, rand: Rand): [Tile, Tile] | null {
  if (!patch) return value % 2 === 0 ? [num(value / 2), num(value / 2)] : null;
  const options: [Tile, Tile][] = [];
  for (const k of [2, 3, 4, 5]) if (value % k === 0 && value / k > 1) options.push([num(value / k), times(k)]);
  const n = 1 + Math.floor(rand() * 9);
  if (value > n) options.push([num(value - n), add(n)], [num(value - n), add(n)]);
  return options.length ? pick(options, rand) : null;
}

/** A board for this recipe that can be finished, or null if this attempt painted itself into a corner. */
export function attempt(recipe: Recipe, rand: Rand): Board | null {
  const cells: (Tile | null)[] = Array.from({ length: recipe.cols * recipe.rows }, () => null);
  cells[Math.floor(rand() * cells.length)] = num(pick(FINALS, rand));
  let patches = recipe.patches;

  for (let tiles = 1; tiles < recipe.tiles; tiles++) {
    // Spread the patches over the whole game instead of using them all up at one end.
    const usePatch = rand() < patches / (recipe.tiles - tiles);
    const spots = cells.flatMap((t, i) => {
      if (t?.kind !== "number" || (!usePatch && t.value % 2) || (usePatch && t.value < 3)) return [];
      const free = neighbours(recipe, i).filter(n => !cells[n]);
      // Bigger numbers are split more often, so the board ends up with a mix of small values.
      return free.flatMap(n => Array.from({ length: Math.ceil(Math.log2(t.value + 1)) }, () => [i, n] as const));
    });
    if (!spots.length) return null;
    const [at, gap] = pick(spots, rand);
    const pair = split(cells[at]!.value, usePatch, rand);
    if (!pair) return null;
    if (usePatch) patches--;
    const flip = rand() < 0.5;
    cells[at] = pair[flip ? 1 : 0];
    cells[gap] = pair[flip ? 0 : 1];
  }
  return { cols: recipe.cols, rows: recipe.rows, cells };
}

/**
 * How forgiving a board is, from 0 to 1: walking along moves that keep it solvable, the average share of
 * legal moves that would have been fine too. Lower means more traps.
 */
export function forgiveness(board: Board, rand: Rand, walks = 4): number {
  const dead = new Set<string>();
  let sum = 0;
  let steps = 0;
  for (let w = 0; w < walks; w++) {
    let b = board;
    for (let moves = legalMoves(b); moves.length; moves = legalMoves(b)) {
      const good = moves.map(m => applyMove(b, m)!).filter(next => solve(next, dead));
      if (!good.length) return 0;
      sum += good.length / moves.length;
      steps++;
      b = pick(good, rand);
    }
  }
  return sum / steps;
}

/** No filler: enough different numbers, and at least two places to start. */
export function isInteresting(board: Board): boolean {
  const values = board.cells.flatMap(t => (t?.kind === "number" ? [t.value] : []));
  return new Set(values).size >= 4 && Math.max(...values) <= 99 && legalMoves(board).length >= 4;
}
