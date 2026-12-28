// Which puzzle to play: one per mode per day, walking through the pool so nothing repeats until it's used up.
import { cyclePick, daysBetween, puzzleNumber as dayNumber } from "../daily";
import { GAMES } from "../games";
import { readPuzzle } from "./notation";
import { PUZZLES } from "./puzzles";
import type { Op, Puzzle } from "./rules";

export type Mode = "fork" | "pool" | "mutex";
export const MODE_KEYS: readonly Mode[] = ["fork", "pool", "mutex"];

const LAUNCH = GAMES["race-condition"].launchDay;

export function puzzleNumber(day?: string): number {
  return dayNumber(LAUNCH, day);
}

export function dailyPuzzle(mode: Mode, day: string): Puzzle {
  const [text] = cyclePick(PUZZLES[mode].daily, 1, daysBetween(LAUNCH, day), `race-${mode}`);
  return readPuzzle(text!);
}

const MIRROR: Record<Op, Op> = { L: "R", R: "L", U: "U", D: "D" };
const TURN: Record<Op, Op> = { U: "L", L: "U", D: "R", R: "D" };

function remap(p: Puzzle, cell: (i: number) => number, op: Record<Op, Op>): Puzzle {
  return {
    cols: p.cols,
    rows: p.rows,
    walls: p.walls.map(cell),
    pads: p.pads.map(cell),
    gates: p.gates.map(cell),
    threads: p.threads.map(t => ({ start: cell(t.start), port: cell(t.port), program: t.program.map(o => op[o]) }))
  };
}

/** Left and right swapped. */
export const mirror = (p: Puzzle) => remap(p, i => i + p.cols - 1 - 2 * (i % p.cols), MIRROR);
/** Rows and columns swapped. Every board is square. */
export const transpose = (p: Puzzle) => remap(p, i => (i % p.cols) * p.cols + Math.floor(i / p.cols), TURN);

/** A practice puzzle. They come from their own pool, so practising never gives away a daily. */
export function practicePuzzle(mode: Mode, rand: () => number = Math.random): Puzzle {
  const pool = PUZZLES[mode].practice;
  let puzzle = readPuzzle(pool[Math.floor(rand() * pool.length)]!);
  if (rand() < 0.5) puzzle = mirror(puzzle);
  if (rand() < 0.5) puzzle = transpose(puzzle);
  return puzzle;
}
