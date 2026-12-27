// The rules of Merge Conflict: a board of tiles, and what happens when one is merged into its neighbour.

/** A plain number, or a one-use patch that adds to or multiplies the number it meets. */
export interface Tile {
  kind: "number" | "add" | "times";
  value: number;
}

export interface Board {
  cols: number;
  rows: number;
  /** Row by row; null is an empty square. Empty squares never fill up again. */
  cells: readonly (Tile | null)[];
}

/** Tile `from` is dropped on its neighbour `to`; the result stays on `to`. Both are cell indexes. */
export interface Move {
  from: number;
  to: number;
}

export const num = (value: number): Tile => ({ kind: "number", value });
export const add = (value: number): Tile => ({ kind: "add", value });
export const times = (value: number): Tile => ({ kind: "times", value });

export function tileLabel(tile: Tile): string {
  return tile.kind === "add" ? `+${tile.value}` : tile.kind === "times" ? `×${tile.value}` : String(tile.value);
}

/** What two tiles make together, or null if they don't merge. The order doesn't matter. */
export function combine(a: Tile, b: Tile): Tile | null {
  if (a.kind === "number" && b.kind === "number") return a.value === b.value ? num(a.value * 2) : null;
  if (a.kind !== "number" && b.kind !== "number") return null;
  const [patch, n] = a.kind === "number" ? [b, a] : [a, b];
  return num(patch.kind === "add" ? n.value + patch.value : n.value * patch.value);
}

/** Cells directly above, below, left and right. */
export function neighbours(board: Pick<Board, "cols" | "rows">, i: number): number[] {
  const x = i % board.cols;
  const y = Math.floor(i / board.cols);
  const out: number[] = [];
  if (y > 0) out.push(i - board.cols);
  if (x < board.cols - 1) out.push(i + 1);
  if (y < board.rows - 1) out.push(i + board.cols);
  if (x > 0) out.push(i - 1);
  return out;
}

export type Verdict = { ok: true; result: Tile } | { ok: false; reason: "same" | "empty" | "apart" | "patches" | "different" };

/** Whether a move is allowed, and if not, why not. */
export function judge(board: Board, { from, to }: Move): Verdict {
  if (from === to) return { ok: false, reason: "same" };
  const a = board.cells[from];
  const b = board.cells[to];
  if (!a || !b) return { ok: false, reason: "empty" };
  if (!neighbours(board, from).includes(to)) return { ok: false, reason: "apart" };
  const result = combine(a, b);
  if (result) return { ok: true, result };
  return { ok: false, reason: a.kind !== "number" && b.kind !== "number" ? "patches" : "different" };
}

/** The board after a move, or null if the move isn't allowed. */
export function applyMove(board: Board, move: Move): Board | null {
  const verdict = judge(board, move);
  if (!verdict.ok) return null;
  const cells = board.cells.slice();
  cells[move.from] = null;
  cells[move.to] = verdict.result;
  return { ...board, cells };
}

export function legalMoves(board: Board): Move[] {
  const moves: Move[] = [];
  board.cells.forEach((tile, from) => {
    if (!tile) return;
    for (const to of neighbours(board, from)) {
      const other = board.cells[to];
      if (other && combine(tile, other)) moves.push({ from, to });
    }
  });
  return moves;
}

export const tileCount = (board: Board) => board.cells.reduce((n, t) => n + (t ? 1 : 0), 0);
export const isSolved = (board: Board) => tileCount(board) === 1;
/** More than one tile left and nothing to merge. */
export const isStuck = (board: Board) => !isSolved(board) && legalMoves(board).length === 0;

/** Every board of a game, from the start to the position after the last move. Stops at the first illegal move. */
export function playMoves(start: Board, moves: readonly Move[]): Board[] {
  const boards = [start];
  for (const move of moves) {
    const next = applyMove(boards[boards.length - 1]!, move);
    if (!next) break;
    boards.push(next);
  }
  return boards;
}
