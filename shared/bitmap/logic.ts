// Nonogram rules: clues, and solving one row or column at a time. No guessing anywhere, so whatever
// this can solve, a player can solve with logic alone.

/** What a player (or the solver) knows about a square. */
export type Cell = 0 | 1 | 2;
export const UNKNOWN = 0;
export const FILLED = 1;
export const CROSSED = 2;

export interface Clues {
  rows: number[][];
  cols: number[][];
}

/** A row or column of a square board. */
export interface Line {
  kind: "row" | "col";
  index: number;
}

/** Lengths of the runs of filled squares. An empty line gives []. */
export function runs(line: readonly boolean[]): number[] {
  const out: number[] = [];
  let run = 0;
  for (const on of [...line, false]) {
    if (on) run++;
    else if (run) {
      out.push(run);
      run = 0;
    }
  }
  return out;
}

/** Indexes of the squares on a line, left to right or top to bottom. */
export function squaresOf({ kind, index }: Line, size: number): number[] {
  return Array.from({ length: size }, (_, i) => (kind === "row" ? index * size + i : i * size + index));
}

export function cluesFor(solution: readonly boolean[], size: number): Clues {
  const of = (kind: Line["kind"]) =>
    Array.from({ length: size }, (_, index) => runs(squaresOf({ kind, index }, size).map(i => solution[i]!)));
  return { rows: of("row"), cols: of("col") };
}

export const clueOf = (clues: Clues, line: Line) => (line.kind === "row" ? clues.rows : clues.cols)[line.index]!;

/** Whether the filled squares on a line are exactly what its clue asks for. */
export function lineDone(cells: readonly Cell[], clues: Clues, line: Line, size: number): boolean {
  return runs(squaresOf(line, size).map(i => cells[i] === FILLED)).join() === clueOf(clues, line).join();
}

export function allLines(size: number): Line[] {
  return (["row", "col"] as const).flatMap(kind => Array.from({ length: size }, (_, index) => ({ kind, index })));
}

export function isSolved(cells: readonly Cell[], clues: Clues, size: number): boolean {
  return allLines(size).every(line => lineDone(cells, clues, line, size));
}

/** Every way to fit a clue on a line that agrees with what's known. True is filled. */
function arrangements(clue: readonly number[], known: readonly Cell[]): boolean[][] {
  const out: boolean[][] = [];
  const place = (n: number, from: number, line: boolean[]) => {
    if (n === clue.length) {
      const rest = known.slice(from);
      if (!rest.includes(FILLED)) out.push([...line, ...rest.map(() => false)]);
      return;
    }
    const length = clue[n]!;
    const room = clue.slice(n + 1).reduce((sum, c) => sum + c + 1, 0);
    for (let at = from; at + length + room <= known.length; at++) {
      if (known.slice(from, at).includes(FILLED)) break;
      const end = at + length;
      if (known.slice(at, end).includes(CROSSED) || known[end] === FILLED) continue;
      const next = [...line, ...Array<boolean>(at - from).fill(false), ...Array<boolean>(length).fill(true)];
      if (end < known.length) place(n + 1, end + 1, [...next, false]);
      else place(n + 1, end, next);
    }
  };
  place(0, 0, []);
  return out;
}

/** Squares on a line that come out the same in every arrangement, and that weren't known yet. */
export interface Step {
  line: Line;
  found: { square: number; value: typeof FILLED | typeof CROSSED }[];
  /** How many arrangements there were to compare: the fewer, the easier to see. */
  options: number;
}

export function study(cells: readonly Cell[], clues: Clues, line: Line, size: number): Step {
  const squares = squaresOf(line, size);
  const known = squares.map(i => cells[i]!);
  const ways = arrangements(clueOf(clues, line), known);
  const found = squares.flatMap((square, i) => {
    if (known[i] !== UNKNOWN || !ways.length) return [];
    const value = ways[0]![i]!;
    return ways.every(w => w[i] === value) ? [{ square, value: value ? FILLED : CROSSED } as const] : [];
  });
  return { line, found, options: ways.length };
}

/** The easiest line that tells you something new; null if no single line does. Prefers filling over crossing. */
export function nextStep(cells: readonly Cell[], clues: Clues, size: number): Step | null {
  const rank = (s: Step) => (s.found.some(f => f.value === FILLED) ? 0 : 100_000) + s.options;
  const steps = allLines(size)
    .map(line => study(cells, clues, line, size))
    .filter(s => s.found.length > 0);
  return steps.length ? steps.reduce((best, s) => (rank(s) < rank(best) ? s : best)) : null;
}

/** Solves line by line from an empty board. Squares stay UNKNOWN if logic alone doesn't settle them. */
export function solve(clues: Clues, size: number): Cell[] {
  const cells = Array<Cell>(size * size).fill(UNKNOWN);
  for (let changed = true; changed; ) {
    changed = false;
    for (const line of allLines(size)) {
      for (const { square, value } of study(cells, clues, line, size).found) {
        cells[square] = value;
        changed = true;
      }
    }
  }
  return cells;
}
