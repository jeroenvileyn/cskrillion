// Sudo Ku: a sudoku whose digits are file permissions. A digit is a set of switches (r = 4, w = 2, x = 1), and
// a clue or a player's note can say something about each switch separately. The small size has no r: digits 0 to 3.
// Rows, columns and boxes hold every digit once, so each switch is on in exactly half of their cells.

export interface Size {
  /** Cells per row, and the number of different digits. */
  n: number;
  bits: number;
  boxW: number;
  boxH: number;
}

export const SMALL: Size = { n: 4, bits: 2, boxW: 2, boxH: 2 };
export const LARGE: Size = { n: 8, bits: 3, boxW: 4, boxH: 2 };
export const sizeOf = (cells: number): Size => (cells === 16 ? SMALL : LARGE);

/** What is known about each cell: which switches (`known`), and which of those are on (`on`). */
export interface Marks {
  known: readonly number[];
  on: readonly number[];
}

export interface Puzzle {
  size: Size;
  solution: readonly number[];
  /** The switches given away per cell. */
  clue: readonly number[];
}

export type UnitKind = "row" | "column" | "box";
export interface Unit {
  kind: UnitKind;
  index: number;
  cells: readonly number[];
}

export const LETTERS = ["x", "w", "r"] as const;
export const full = (size: Size) => size.n - 1;
export const bitsOf = (size: Size) => Array.from({ length: size.bits }, (_, i) => 1 << (size.bits - 1 - i));
export const letterOf = (bit: number) => LETTERS[Math.log2(bit)]!;

/** "r-x" style; "·" for a switch that isn't known. */
export const asText = (size: Size, known: number, on: number) =>
  bitsOf(size)
    .map(b => (!(known & b) ? "·" : on & b ? letterOf(b) : "-"))
    .join("");

const unitCache = new Map<Size, Unit[]>();
export function units(size: Size): Unit[] {
  let list = unitCache.get(size);
  if (!list) {
    const { n, boxW, boxH } = size;
    const range = Array.from({ length: n }, (_, i) => i);
    list = [
      ...range.map((r): Unit => ({ kind: "row", index: r, cells: range.map(c => r * n + c) })),
      ...range.map((c): Unit => ({ kind: "column", index: c, cells: range.map(r => r * n + c) })),
      ...range.map((b): Unit => {
        const top = Math.floor(b / (n / boxW)) * boxH;
        const left = (b % (n / boxW)) * boxW;
        return { kind: "box", index: b, cells: range.map(i => (top + Math.floor(i / boxW)) * n + left + (i % boxW)) };
      })
    ];
    unitCache.set(size, list);
  }
  return list;
}

const peerCache = new Map<Size, number[][]>();
export function peers(size: Size): number[][] {
  let list = peerCache.get(size);
  if (!list) {
    list = Array.from({ length: size.n * size.n }, (_, i) => [...new Set(units(size).filter(u => u.cells.includes(i)).flatMap(u => u.cells))].filter(c => c !== i));
    peerCache.set(size, list);
  }
  return list;
}

export const clueMarks = (p: Puzzle): Marks => ({ known: p.clue, on: p.solution.map((v, i) => v & p.clue[i]!) });

export const isSolved = (p: Puzzle, m: Marks) => p.solution.every((v, i) => m.known[i] === full(p.size) && m.on[i] === v);
export const isFull = (size: Size, m: Marks) => m.known.every(k => k === full(size));

/** Cells that break a rule as they stand: a digit twice in a unit, or a switch on (or off) too often. */
export function conflicts(size: Size, m: Marks): Set<number> {
  const bad = new Set<number>();
  for (const { cells } of units(size)) {
    for (const v of cells.keys()) {
      const same = cells.filter(c => m.known[c] === full(size) && m.on[c] === v);
      if (same.length > 1) same.forEach(c => bad.add(c));
    }
    for (const bit of bitsOf(size))
      for (const want of [bit, 0]) {
        const same = cells.filter(c => m.known[c]! & bit && (m.on[c]! & bit) === want);
        if (same.length > size.n / 2) same.forEach(c => bad.add(c));
      }
  }
  return bad;
}
