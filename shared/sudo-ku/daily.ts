// Which puzzle to play. The pool holds base puzzles; every day gets one of them in a disguise of its own: rows, columns
// and switches trade places and switches flip. That keeps the logic (and so the difficulty) but looks like a new puzzle.
import { cyclePick, daysBetween, puzzleNumber as dayNumber, seeded, shuffle } from "../daily";
import { GAMES } from "../games";
import type { Puzzle, Size } from "./grid";
import { readPuzzle } from "./notation";
import { PUZZLES } from "./puzzles";

export type Mode = "guest" | "user" | "root";
export const MODE_KEYS: readonly Mode[] = ["guest", "user", "root"];

const LAUNCH = GAMES["sudo-ku"].launchDay;

export function puzzleNumber(day?: string): number {
  return dayNumber(LAUNCH, day);
}

/** The lines 0 to n - 1 in a new order that keeps bands of `band` lines together. */
function mixLines(size: Size, band: number, rand: () => number): number[] {
  const bands = Array.from({ length: size.n / band }, (_, b) => Array.from({ length: band }, (_, i) => b * band + i));
  return shuffle(bands, rand).flatMap(lines => shuffle(lines, rand));
}

export function disguise(p: Puzzle, rand: () => number): Puzzle {
  const { size } = p;
  const rows = mixLines(size, size.boxH, rand);
  const cols = mixLines(size, size.boxW, rand);
  const bits = shuffle(Array.from({ length: size.bits }, (_, i) => i), rand);
  const flip = Math.floor(rand() * size.n);
  const move = (v: number) => bits.reduce((out, to, from) => out | (((v >> from) & 1) << to), 0);
  const cells = rows.flatMap(r => cols.map(c => r * size.n + c));
  return { size, solution: cells.map(i => move(p.solution[i]!) ^ flip), clue: cells.map(i => move(p.clue[i]!)) };
}

export function dailyPuzzle(mode: Mode, day: string): Puzzle {
  const [text] = cyclePick(PUZZLES[mode].daily, 1, daysBetween(LAUNCH, day), `sudo-${mode}`);
  return disguise(readPuzzle(text!), seeded(`sudo-${mode}|${day}`));
}

/** A practice puzzle. They come from their own pool, so practising never gives away a daily. */
export function practicePuzzle(mode: Mode, rand: () => number = Math.random): Puzzle {
  const pool = PUZZLES[mode].practice;
  return disguise(readPuzzle(pool[Math.floor(rand() * pool.length)]!), rand);
}
