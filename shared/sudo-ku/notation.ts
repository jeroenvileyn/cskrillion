// A puzzle as two strings of digits, cell by cell: the solution, and which switches are given away.
import { sizeOf, type Puzzle } from "./grid";

export function readPuzzle(text: string): Puzzle {
  const [solution = "", clue = ""] = text.split(" ").map(s => [...s].map(Number));
  return { size: sizeOf(solution.length), solution: solution as number[], clue: clue as number[] };
}

export const writePuzzle = (p: Puzzle) => `${p.solution.join("")} ${p.clue.join("")}`;
