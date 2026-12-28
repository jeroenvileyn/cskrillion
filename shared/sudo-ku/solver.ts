// Solves the way a person would, one explainable step at a time, using only what's on the board. Hints come from here,
// and a puzzle is only good when this gets to the end: every step is certain, so that also proves there's one solution.
import { bitsOf, full, isFull, peers, units, type Marks, type Size, type Unit } from "./grid";

export type Reason =
  /** A unit already has all its cells with this switch on (or off), so the others are the opposite. */
  | { kind: "count"; unit: Unit; bit: number; on: boolean }
  /** Every digit that still fits here agrees on these switches. */
  | { kind: "fits"; digits: number[] }
  /** Only one cell in the unit can hold this digit. */
  | { kind: "place"; unit: Unit; digit: number }
  /** Two cells share the same two digits, which leaves less for the rest of the unit. */
  | { kind: "pair"; unit: Unit; pair: [number, number]; digits: number[]; then: "fits" | "place" };

export interface Step {
  /** What each cell becomes, as far as it's known. */
  sets: { cell: number; known: number; on: number }[];
  why: Reason;
}

export interface Skills {
  count: boolean;
  pairs: boolean;
}
export const ALL_SKILLS: Skills = { count: true, pairs: true };

/** The digits that still fit each cell, as a set of flags (1 << digit). */
export function candidates(size: Size, m: Marks): number[] {
  const all = full(size);
  return m.known.map((k, i) => {
    const on = m.on[i]!;
    if (k === all) return 1 << on;
    let set = 0;
    for (let v = 0; v < size.n; v++) if ((v & k) === on) set |= 1 << v;
    for (const p of peers(size)[i]!) if (m.known[p] === all) set &= ~(1 << m.on[p]!);
    return set;
  });
}

const digitsIn = (set: number) => Array.from({ length: 8 }, (_, v) => v).filter(v => set & (1 << v));
const sizeOfSet = (set: number) => {
  let n = 0;
  for (; set; set &= set - 1) n++;
  return n;
};

/** Switches the remaining digits agree on, beyond what's known already. */
function agreed(size: Size, known: number, set: number): { known: number; on: number } | null {
  let and = full(size);
  let or = 0;
  for (let v = 0; v < size.n; v++)
    if (set & (1 << v)) {
      and &= v;
      or |= v;
    }
  const sure = and | (full(size) & ~or);
  return set && sure & ~known ? { known: sure, on: and } : null;
}

function fits(size: Size, m: Marks, cand: number[]): Step | null {
  let best: Step | null = null;
  for (let i = 0; i < cand.length; i++) {
    if (m.known[i] === full(size)) continue;
    const a = agreed(size, m.known[i]!, cand[i]!);
    if (!a) continue;
    const step: Step = { sets: [{ cell: i, ...a }], why: { kind: "fits", digits: digitsIn(cand[i]!) } };
    // A cell with a single digit left is easier to see than one where the leftovers happen to agree.
    if (a.known === full(size)) return step;
    best ??= step;
  }
  return best;
}

function place(size: Size, m: Marks, cand: number[]): Step | null {
  for (const unit of units(size))
    for (let v = 0; v < size.n; v++) {
      let at = -1;
      let n = 0;
      for (const c of unit.cells)
        if (cand[c]! & (1 << v)) {
          at = c;
          n++;
        }
      if (n === 1 && m.known[at] !== full(size)) return { sets: [{ cell: at, known: full(size), on: v }], why: { kind: "place", unit, digit: v } };
    }
  return null;
}

/** The easiest next step, or null when these skills get no further. Expects marks without mistakes. */
export function nextStep(size: Size, m: Marks, skills: Skills = ALL_SKILLS): Step | null {
  if (skills.count)
    for (const unit of units(size))
      for (const bit of bitsOf(size)) {
        const open = unit.cells.filter(c => !(m.known[c]! & bit));
        if (!open.length) continue;
        const on = unit.cells.filter(c => m.on[c]! & bit).length;
        const off = size.n - open.length - on;
        if (on !== size.n / 2 && off !== size.n / 2) continue;
        const value = on === size.n / 2 ? 0 : bit;
        return {
          sets: open.map(cell => ({ cell, known: m.known[cell]! | bit, on: m.on[cell]! | value })),
          why: { kind: "count", unit, bit, on: value === 0 }
        };
      }

  const cand = candidates(size, m);
  const simple = fits(size, m, cand) ?? place(size, m, cand);
  if (simple || !skills.pairs) return simple;

  for (const unit of units(size)) {
    const twos = unit.cells.filter(c => sizeOfSet(cand[c]!) === 2);
    for (let i = 0; i < twos.length; i++)
      for (let j = i + 1; j < twos.length; j++) {
        const [a, b] = [twos[i]!, twos[j]!];
        if (cand[a] !== cand[b]) continue;
        const less = cand.slice();
        for (const c of unit.cells) if (c !== a && c !== b) less[c]! &= ~cand[a]!;
        const step = fits(size, m, less) ?? place(size, m, less);
        if (step) return { ...step, why: { kind: "pair", unit, pair: [a, b], digits: digitsIn(cand[a]!), then: step.why.kind as "fits" | "place" } };
      }
  }
  return null;
}

export function applyStep(m: Marks, step: Step): Marks {
  const known = m.known.slice();
  const on = m.on.slice();
  for (const s of step.sets) {
    known[s.cell] = s.known;
    on[s.cell] = s.on;
  }
  return { known, on };
}

/** All steps to the end, or null when it can't be finished without guessing. */
export function solve(size: Size, start: Marks, skills: Skills = ALL_SKILLS): Step[] | null {
  const steps: Step[] = [];
  let m = start;
  while (!isFull(size, m)) {
    const step = nextStep(size, m, skills);
    if (!step) return null;
    steps.push(step);
    m = applyStep(m, step);
  }
  return steps;
}
