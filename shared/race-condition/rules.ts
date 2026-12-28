// The rules of Race Condition. Every thread has a fixed program of steps; the player only decides whose turn it is.
// A step into a wall, a closed gate or another thread doesn't move the thread, but it is used up all the same.
// Solved when every program has finished and every thread stands on its own port.

export type Op = "U" | "D" | "L" | "R";

export interface Puzzle {
  cols: number;
  rows: number;
  walls: readonly number[];
  /** Standing on a pad (any thread will do) opens every gate. */
  pads: readonly number[];
  gates: readonly number[];
  threads: readonly Thread[];
}

export interface Thread {
  start: number;
  port: number;
  program: readonly Op[];
}

export interface State {
  /** Square of each thread. */
  at: readonly number[];
  /** Steps each thread has used. */
  used: readonly number[];
}

/** What a step ran into, or null when it went through. */
export type Hit = "edge" | "wall" | "gate" | "thread" | null;

export const THREAD_NAMES = ["A", "B", "C"] as const;

export const startState = (p: Puzzle): State => ({ at: p.threads.map(t => t.start), used: p.threads.map(() => 0) });

/** The square one step away, or null off the edge. */
export function neighbour(p: Puzzle, cell: number, op: Op): number | null {
  const x = (cell % p.cols) + (op === "L" ? -1 : op === "R" ? 1 : 0);
  const y = Math.floor(cell / p.cols) + (op === "U" ? -1 : op === "D" ? 1 : 0);
  return x < 0 || y < 0 || x >= p.cols || y >= p.rows ? null : y * p.cols + x;
}

export const gatesOpen = (p: Puzzle, s: State) => p.pads.some(pad => s.at.includes(pad));

export const nextOp = (p: Puzzle, s: State, thread: number): Op | undefined => p.threads[thread]?.program[s.used[thread]!];

/** What happens if this thread takes its next step now. Null when its program has finished. */
export function look(p: Puzzle, s: State, thread: number): { to: number; hit: Hit } | null {
  const op = nextOp(p, s, thread);
  if (!op) return null;
  const from = s.at[thread]!;
  const to = neighbour(p, from, op);
  const hit: Hit =
    to === null ? "edge" : p.walls.includes(to) ? "wall" : s.at.includes(to) ? "thread" : p.gates.includes(to) && !gatesOpen(p, s) ? "gate" : null;
  return { to: hit ? from : to!, hit };
}

export function step(p: Puzzle, s: State, thread: number): State | null {
  const next = look(p, s, thread);
  if (!next) return null;
  return { at: s.at.map((c, i) => (i === thread ? next.to : c)), used: s.used.map((n, i) => (i === thread ? n + 1 : n)) };
}

export const isFinished = (p: Puzzle, s: State) => p.threads.every((t, i) => s.used[i] === t.program.length);
export const isSolved = (p: Puzzle, s: State) => isFinished(p, s) && p.threads.every((t, i) => s.at[i] === t.port);

/** Every state from the start on. Stops at the first turn that can't be taken. */
export function run(p: Puzzle, order: readonly number[]): State[] {
  const states = [startState(p)];
  for (const thread of order) {
    const next = step(p, states[states.length - 1]!, thread);
    if (!next) break;
    states.push(next);
  }
  return states;
}

/** How often the turn passes from one thread to another. */
export const switches = (order: readonly number[]) => order.filter((t, i) => i > 0 && t !== order[i - 1]).length;
