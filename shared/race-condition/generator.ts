// Makes puzzles by letting random programs run in a random order and putting the ports where the threads end up.
// Nearly all of those are dull, so `rate` measures what makes one worth solving. Used by scripts/race-condition-puzzles.mjs.
import { shuffle } from "../daily";
import { look, run, startState, step, switches, type Op, type Puzzle, type Thread } from "./rules";
import { createSolver, orders } from "./solver";

export interface Recipe {
  size: number;
  threads: number;
  steps: number;
  walls: number;
  gate?: boolean;
}

const OPS: readonly Op[] = ["U", "D", "L", "R"];
const BACK: Record<Op, Op> = { U: "D", D: "U", L: "R", R: "L" };

function program(steps: number, rand: () => number): Op[] {
  const ops: Op[] = [];
  while (ops.length < steps) {
    const op = OPS[Math.floor(rand() * 4)]!;
    const last = ops[ops.length - 1];
    // Turning straight back or marching on for ever makes a program boring.
    if (last && op === BACK[last]) continue;
    if (op === last && op === ops[ops.length - 2]) continue;
    ops.push(op);
  }
  return ops;
}

export function attempt(r: Recipe, rand: () => number): Puzzle | null {
  const free = shuffle(Array.from({ length: r.size * r.size }, (_, i) => i), rand);
  const take = (n: number) => free.splice(0, n);
  const base = { cols: r.size, rows: r.size, walls: take(r.walls), pads: [] as number[], gates: [] as number[] };
  const threads: Thread[] = take(r.threads).map(start => ({ start, port: start, program: program(r.steps, rand) }));
  const draft: Puzzle = { ...base, threads };
  const order = shuffle(threads.flatMap((t, i) => t.program.map(() => i)), rand);
  if (r.gate) {
    // Close off a square that one thread enters, and put the pad under a thread that stands still at that moment.
    const states = run(draft, order);
    const k = 1 + Math.floor(rand() * order.length);
    const mover = order[k - 1]!;
    const gate = states[k]!.at[mover]!;
    const holder = (mover + 1 + Math.floor(rand() * (r.threads - 1))) % r.threads;
    const pad = states[k]!.at[holder]!;
    if (gate === states[k - 1]!.at[mover] || threads.some(t => t.start === gate || t.start === pad)) return null;
    base.gates.push(gate);
    base.pads.push(pad);
  }
  const end = run(draft, order).at(-1)!;
  const taken = [...base.pads, ...base.gates, ...threads.map(t => t.start)];
  if (end.at.some(c => taken.includes(c))) return null;
  return { ...draft, threads: threads.map((t, i) => ({ ...t, port: end.at[i]! })) };
}

export interface Rating {
  /** Share of all orders that solve it. */
  luck: number;
  /** Fewest switches needed. */
  par: number;
  /** Times a thread runs into another one in the neatest solution. */
  bumps: number;
}

/** Where a thread ends up with the board to itself, and how often it walks into something. */
export function alone(p: Puzzle, thread: number): { end: number; hits: number } {
  const solo: Puzzle = { ...p, threads: [p.threads[thread]!] };
  let s = startState(solo);
  let hits = 0;
  for (let next = look(solo, s, 0); next; next = look(solo, s, 0)) {
    if (next.hit) hits++;
    s = step(solo, s, 0)!;
  }
  return { end: s.at[0]!, hits };
}

/** Null when the puzzle isn't worth keeping. */
export function rate(p: Puzzle): Rating | null {
  // Left to itself no thread finds its port, so everyone needs someone else to get in the way (or to hold the gate).
  for (let i = 0; i < p.threads.length; i++) {
    const solo = alone(p, i);
    if (solo.end === p.threads[i]!.port || solo.hits > 2) return null;
  }
  const solver = createSolver(p);
  const start = startState(p);
  const order = solver.solve(start, null);
  if (!order) return null;
  if (p.gates.length && createSolver({ ...p, gates: [], walls: [...p.walls, ...p.gates] }).wins(start) > 0) return null;
  let s = start;
  let bumps = 0;
  for (const t of order) {
    if (look(p, s, t)!.hit === "thread") bumps++;
    s = step(p, s, t)!;
  }
  return { luck: solver.wins(start) / orders(p), par: switches(order), bumps };
}
