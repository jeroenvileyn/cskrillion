// Looks at every possible order of turns. Many orders lead to the same position, so remembering positions keeps it quick.
import { isFinished, isSolved, run, startState, step, type Puzzle, type State } from "./rules";


export interface Solver {
  /** Number of ways to finish correctly from here. */
  wins(s: State): number;
  /** Fewest switches still needed after `last` had the turn, or Infinity when it can't be solved any more. */
  fewest(s: State, last: number | null): number;
  /** A correct order from here with the fewest switches, or null. */
  solve(s: State, last: number | null): number[] | null;
}

export function createSolver(p: Puzzle): Solver {
  const winsAt = new Map<number, number>();
  const fewestAt = new Map<number, number>();
  const cells = p.cols * p.rows;
  const longest = Math.max(...p.threads.map(t => t.program.length)) + 1;
  /** A position as one number: every square and every step count is a digit. */
  const key = (s: State) => {
    let k = 0;
    for (let i = 0; i < s.at.length; i++) k = (k * cells + s.at[i]!) * longest + s.used[i]!;
    return k;
  };
  const threads = p.threads.map((_, i) => i);

  const wins = (s: State): number => {
    if (isFinished(p, s)) return isSolved(p, s) ? 1 : 0;
    const k = key(s);
    let n = winsAt.get(k);
    if (n === undefined) {
      n = 0;
      for (const t of threads) {
        const next = step(p, s, t);
        if (next) n += wins(next);
      }
      winsAt.set(k, n);
    }
    return n;
  };

  const fewest = (s: State, last: number | null): number => {
    if (wins(s) === 0) return Infinity;
    if (isFinished(p, s)) return 0;
    const k = key(s) * 4 + (last ?? 3);
    let best = fewestAt.get(k);
    if (best === undefined) {
      best = Infinity;
      for (const t of threads) {
        const next = step(p, s, t);
        if (next) best = Math.min(best, fewest(next, t) + (last === null || last === t ? 0 : 1));
      }
      fewestAt.set(k, best);
    }
    return best;
  };

  const solve = (from: State, last: number | null): number[] | null => {
    if (wins(from) === 0) return null;
    const order: number[] = [];
    let s = from;
    while (!isFinished(p, s)) {
      const goal = fewest(s, last);
      const t = threads.find(t => {
        const next = step(p, s, t);
        return next !== null && fewest(next, t) + (last === null || last === t ? 0 : 1) === goal;
      })!;
      order.push(t);
      s = step(p, s, t)!;
      last = t;
    }
    return order;
  };

  return { wins, fewest, solve };
}

const cache = new WeakMap<Puzzle, Solver>();
/** The solver for a puzzle, kept so hints don't start from scratch. */
export function solverFor(p: Puzzle): Solver {
  let solver = cache.get(p);
  if (!solver) cache.set(p, (solver = createSolver(p)));
  return solver;
}

/** Fewest switches any solution needs. */
export const par = (p: Puzzle) => solverFor(p).fewest(startState(p), null);

/** The last turn after which the puzzle could still be solved, and how to finish from there. */
export function lastGood(p: Puzzle, order: readonly number[]): { index: number; solution: number[] } | null {
  const states = run(p, order);
  for (let i = states.length - 1; i >= 0; i--) {
    const solution = solverFor(p).solve(states[i]!, order[i - 1] ?? null);
    if (solution) return { index: i, solution };
  }
  return null;
}

/** Number of different orders of turns. */
export function orders(p: Puzzle): number {
  let total = 1;
  let n = 0;
  for (const t of p.threads) for (let k = 1; k <= t.program.length; k++) total = (total * ++n) / k;
  return Math.round(total);
}
