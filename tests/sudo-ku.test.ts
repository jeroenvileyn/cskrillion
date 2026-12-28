// Sudo Ku: the grid, the step-by-step solver, playing, and every puzzle in the pools.
import { describe, expect, it } from "vitest";
import { addDays, seeded } from "../shared/daily";
import { GAMES } from "../shared/games";
import { dailyPuzzle, disguise, MODE_KEYS, practicePuzzle } from "../shared/sudo-ku/daily";
import { asText, clueMarks, conflicts, full, isSolved, LARGE, peers, SMALL, units, type Marks, type Puzzle } from "../shared/sudo-ku/grid";
import { readPuzzle, writePuzzle } from "../shared/sudo-ku/notation";
import { allows, clear, hint, HELP_COST, isDone, MAX_SCORE, newPlay, restart, score, setBit, setDigit, tally, type Play } from "../shared/sudo-ku/play";
import { PUZZLES } from "../shared/sudo-ku/puzzles";
import { ALL_SKILLS, applyStep, candidates, nextStep, solve } from "../shared/sudo-ku/solver";

const blank = (n: number): { known: number[]; on: number[] } => ({ known: Array(n).fill(0), on: Array(n).fill(0) });

/** Counts solutions (up to 2) by plain trial and error, without any of the solver's logic. */
function countSolutions(p: Puzzle): number {
  const { size } = p;
  const m = clueMarks(p);
  const near = peers(size);
  const grid = Array<number>(p.solution.length).fill(-1);
  const options = (i: number) => Array.from({ length: size.n }, (_, v) => v).filter(v => (v & m.known[i]!) === m.on[i] && !near[i]!.some(c => grid[c] === v));
  let found = 0;
  const go = () => {
    let at = -1;
    let list: number[] = [];
    for (let i = 0; i < grid.length; i++) {
      if (grid[i] !== -1) continue;
      const o = options(i);
      if (at === -1 || o.length < list.length) [at, list] = [i, o];
      if (!o.length) return;
    }
    if (at === -1) return void found++;
    for (const v of list) {
      grid[at] = v;
      go();
      if (found > 1) return;
    }
    grid[at] = -1;
  };
  go();
  return found;
}

describe("the grid", () => {
  it("writes switches like file permissions", () => {
    expect(asText(LARGE, 7, 5)).toBe("r-x");
    expect(asText(LARGE, 5, 4)).toBe("r·-");
    expect(asText(SMALL, 3, 2)).toBe("w-");
  });

  it("splits into rows, columns and boxes", () => {
    for (const size of [SMALL, LARGE]) {
      const list = units(size);
      expect(list.length).toBe(size.n * 3);
      for (const u of list) expect(new Set(u.cells).size).toBe(size.n);
      expect(new Set(list.filter(u => u.kind === "box").flatMap(u => u.cells)).size).toBe(size.n ** 2);
    }
    expect(units(LARGE).find(u => u.kind === "box" && u.index === 3)!.cells).toEqual([20, 21, 22, 23, 28, 29, 30, 31]);
  });

  it("spots a repeated digit and a switch that's on too often", () => {
    const m = blank(16);
    for (const c of [0, 3]) [m.known[c], m.on[c]] = [3, 2];
    expect([...conflicts(SMALL, m)]).toEqual([0, 3]);
    const w = blank(16);
    for (const c of [0, 1, 2]) [w.known[c], w.on[c]] = [2, 2];
    expect([...conflicts(SMALL, w)].sort()).toEqual([0, 1, 2]);
  });
});

describe("solving step by step", () => {
  it("knows the rest once half of a unit has a switch", () => {
    const m = blank(16);
    for (const c of [0, 1]) [m.known[c], m.on[c]] = [2, 2];
    const step = nextStep(SMALL, m)!;
    expect(step.why).toMatchObject({ kind: "count", bit: 2, on: true });
    expect(step.sets).toEqual([{ cell: 2, known: 2, on: 0 }, { cell: 3, known: 2, on: 0 }]);
  });

  it("only allows digits that match the known switches and the neighbours", () => {
    const m = blank(64);
    [m.known[0], m.on[0]] = [4, 4];
    [m.known[1], m.on[1]] = [7, 6];
    expect(candidates(LARGE, m)[0]).toBe((1 << 4) | (1 << 5) | (1 << 7));
  });
});

describe("playing", () => {
  const p = readPuzzle(PUZZLES.user.daily[0]!);
  const start = newPlay(p);
  const empty = p.clue.indexOf(0);
  const partial = p.clue.findIndex(c => c && c !== 7);
  const given = p.clue.indexOf(7);

  it("fills in, toggles and clears, but never touches a clue", () => {
    const five = setDigit(start, [empty], 5);
    expect([five.marks.known[empty], five.marks.on[empty]]).toEqual([7, 5]);
    expect(setDigit(five, [empty], 5).marks).toEqual(start.marks);
    expect(setBit(start, [empty], 4, false).marks.known[empty]).toBe(4);
    expect(setBit(setBit(start, [empty], 4, false), [empty], 4, false).marks).toEqual(start.marks);
    expect(setDigit(start, [given], 1)).toBe(start);
    expect(clear(setDigit(start, [partial], p.solution[partial]!), [partial]).marks).toEqual(start.marks);
    const against = p.solution[partial]! ^ p.clue[partial]!;
    expect(allows(start, partial, against)).toBe(false);
    expect(setDigit(start, [partial], against)).toBe(start);
    expect(restart(five).marks).toEqual(start.marks);
  });

  it("offers the rest of a unit once half is known", () => {
    const m = blank(16);
    for (const c of [0, 1]) [m.known[c], m.on[c]] = [2, 0];
    expect(tally(SMALL, m, units(SMALL)[0]!, 2)).toEqual({ on: 0, off: 2, open: [2, 3], rest: true });
    expect(tally(SMALL, m, units(SMALL)[0]!, 1).rest).toBe(null);
  });

  it("clears mistakes first, and costs points", () => {
    const wrong = setDigit(start, [empty], p.solution[empty]! ^ 7);
    const h = hint(wrong)!;
    expect(h.cells).toEqual([empty]);
    expect(h.play.marks).toEqual(start.marks);
    expect(score(h.play)).toBe(MAX_SCORE - HELP_COST);
  });

  it("keeps the switches that were right when it clears a mistake", () => {
    const h = hint(setDigit(start, [empty], p.solution[empty]! ^ 1))!;
    expect([h.play.marks.known[empty], h.play.marks.on[empty]]).toEqual([6, p.solution[empty]! & 6]);
  });

  it("can be finished on hints alone", () => {
    let play: Play = newPlay(dailyPuzzle("root", "2027-01-05"));
    for (let i = 0; i < 200 && !isDone(play); i++) {
      const h = hint(play)!;
      expect(h.text).not.toMatch(/undefined|NaN/);
      play = h.play;
    }
    expect(isDone(play)).toBe(true);
  });
});

describe("the puzzle pools", () => {
  const all = MODE_KEYS.flatMap(m => [...PUZZLES[m].daily, ...PUZZLES[m].practice].map(text => [m, text] as const));

  it("has 60 dailies and at least 30 practice puzzles per size, all different", () => {
    for (const m of MODE_KEYS) {
      expect(PUZZLES[m].daily.length).toBe(60);
      expect(PUZZLES[m].practice.length).toBeGreaterThanOrEqual(30);
    }
    expect(new Set(all.map(([, t]) => t)).size).toBe(all.length);
  });

  it.each(MODE_KEYS)("%s: a real sudoku that never needs a guess, with half secrets", mode => {
    for (const [, text] of all.filter(([m]) => m === mode)) {
      const p = readPuzzle(text);
      expect(writePuzzle(p)).toBe(text);
      for (const u of units(p.size)) expect(new Set(u.cells.map(c => p.solution[c])).size, text).toBe(p.size.n);
      const steps = solve(p.size, clueMarks(p), { count: true, pairs: mode === "root" });
      expect(steps, text).not.toBeNull();
      expect(isSolved(p, steps!.reduce<Marks>(applyStep, clueMarks(p))), text).toBe(true);
      expect(p.clue.filter(c => c && c !== full(p.size)).length, text).toBeGreaterThanOrEqual(4);
      if (mode === "root") expect(solve(p.size, clueMarks(p), { ...ALL_SKILLS, count: false }), text).toBeNull();
    }
  });

  it.each(MODE_KEYS)("%s: trial and error agrees there's one solution", mode => {
    for (const text of PUZZLES[mode].daily.slice(0, 20)) expect(countSolutions(readPuzzle(text)), text).toBe(1);
  });

  it("keeps a puzzle just as solvable in any disguise", () => {
    const rand = seeded("disguise");
    for (const m of MODE_KEYS)
      for (let i = 0; i < 10; i++) {
        const p = disguise(readPuzzle(PUZZLES[m].daily[i]!), rand);
        const steps = solve(p.size, clueMarks(p));
        expect(steps && isSolved(p, steps.reduce<Marks>(applyStep, clueMarks(p)))).toBe(true);
      }
    expect(practicePuzzle("root").solution.length).toBe(64);
  });

  it("gives every day its own puzzle, the same for everyone", () => {
    const launch = GAMES["sudo-ku"].launchDay;
    for (const m of MODE_KEYS) {
      const days = Array.from({ length: 180 }, (_, i) => writePuzzle(dailyPuzzle(m, addDays(launch, i))));
      expect(new Set(days).size).toBe(180);
      expect(writePuzzle(dailyPuzzle(m, launch))).toBe(days[0]);
    }
  });
});
