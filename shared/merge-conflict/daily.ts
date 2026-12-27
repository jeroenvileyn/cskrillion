// Which board to play: one per mode per day, walking through the pool so nothing repeats until it's used up.
import { cyclePick, daysBetween, puzzleNumber as dayNumber } from "../daily";
import { GAMES } from "../games";
import type { Board } from "./board";
import { BOARDS } from "./boards";
import { readBoard } from "./notation";

export type Mode = "hotfix" | "feature" | "monorepo";
export const MODE_KEYS: readonly Mode[] = ["hotfix", "feature", "monorepo"];

const LAUNCH = GAMES["merge-conflict"].launchDay;

export function puzzleNumber(day?: string): number {
  return dayNumber(LAUNCH, day);
}

export function dailyBoard(mode: Mode, day: string): Board {
  const [text] = cyclePick(BOARDS[mode].daily, 1, daysBetween(LAUNCH, day), `merge-${mode}`);
  return readBoard(text!);
}

function mirror(board: Board): Board {
  return { ...board, cells: board.cells.map((_, i) => board.cells[i + board.cols - 1 - 2 * (i % board.cols)]!) };
}

function flip(board: Board): Board {
  const { cols, rows, cells } = board;
  return { ...board, cells: cells.map((_, i) => cells[(rows - 1 - Math.floor(i / cols)) * cols + (i % cols)]!) };
}

/** A practice board. They come from their own pool, so practising never gives away a daily. */
export function practiceBoard(mode: Mode, rand: () => number = Math.random): Board {
  const pool = BOARDS[mode].practice;
  let board = readBoard(pool[Math.floor(rand() * pool.length)]!);
  if (rand() < 0.5) board = mirror(board);
  if (rand() < 0.5) board = flip(board);
  return board;
}
