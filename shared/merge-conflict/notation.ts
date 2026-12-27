// Boards as short strings, e.g. "4 4 +3/2 . x2/2 8 1".
import { add, num, times, type Board, type Tile } from "./board";

const SIGN = { number: "", add: "+", times: "x" } as const;

export function writeBoard(board: Board): string {
  const words = board.cells.map(t => (t ? SIGN[t.kind] + t.value : "."));
  return Array.from({ length: board.rows }, (_, y) => words.slice(y * board.cols, (y + 1) * board.cols).join(" ")).join("/");
}

function readTile(word: string): Tile | null {
  const m = /^([+x]?)([1-9]\d*)$/.exec(word);
  if (!m) return null;
  const value = Number(m[2]);
  return m[1] === "+" ? add(value) : m[1] === "x" ? times(value) : num(value);
}

export function readBoard(text: string): Board {
  const rows = text.split("/").map(row => row.split(" "));
  return { cols: rows[0]!.length, rows: rows.length, cells: rows.flat().map(readTile) };
}
