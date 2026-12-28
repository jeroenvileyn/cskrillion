// Race Condition: the rules, the solver, and every puzzle in the pools.
import { describe, expect, it } from "vitest";
import { addDays } from "../shared/daily";
import { GAMES } from "../shared/games";
import { dailyPuzzle, mirror, MODE_KEYS, practicePuzzle, transpose } from "../shared/race-condition/daily";
import { alone, rate } from "../shared/race-condition/generator";
import { readPuzzle, writePuzzle } from "../shared/race-condition/notation";
import { HELP_COST, isDone, isLost, MAX_SCORE, rewind, rollback, score, take, type Play } from "../shared/race-condition/play";
import { PUZZLES } from "../shared/race-condition/puzzles";
import { gatesOpen, isSolved, look, run, startState, switches } from "../shared/race-condition/rules";
import { createSolver, lastGood, orders, par } from "../shared/race-condition/solver";

const play = (text: string, order: number[] = []): Play => ({ puzzle: readPuzzle(text), order, help: 0 });
const end = (text: string, order: number[]) => run(readPuzzle(text), order).at(-1)!;

describe("taking turns", () => {
  it("moves one thread one step", () => {
    expect(end("A.a/B.b RR RR", [0])).toEqual({ at: [1, 3], used: [1, 0] });
  });

  it("uses up a step that runs into the edge, a wall or another thread", () => {
    const hit = (text: string) => look(readPuzzle(text), startState(readPuzzle(text)), 0)!.hit;
    expect(hit("A.a L")).toBe("edge");
    expect(hit("A#a R")).toBe("wall");
    expect(hit("ABab R R")).toBe("thread");
    expect(hit("a.A L")).toBe(null);
    expect(end("ABab R R", [0])).toEqual({ at: [0, 1], used: [1, 0] });
  });

  it("doesn't wrap around to the next row", () => {
    expect(end("a.A/... R", [0]).at).toEqual([2]);
  });

  it("opens the gate only while somebody stands on the pad", () => {
    const text = "A=a./Bo.b RR RRR";
    expect(end(text, [0]).at[0]).toBe(0);
    expect(end(text, [1, 0]).at[0]).toBe(1);
    expect(end(text, [1, 1, 0]).at[0]).toBe(0);
    // Someone already in the gateway can still walk out after it closes.
    expect(end(text, [1, 0, 1, 0]).at[0]).toBe(2);
    expect(gatesOpen(readPuzzle(text), end(text, [1]))).toBe(true);
  });

  it("is solved only when every program is done and everyone is home", () => {
    expect(isDone(play("AaBb RR R", [0, 0, 1]))).toBe(true);
    expect(isLost(play("AaBb RR R", [1, 0, 0]))).toBe(true);
    expect(isDone(play("AaBb RR R", [0]))).toBe(false); // home, but A still has a step to take
  });

  it("counts switches", () => {
    expect(switches([])).toBe(0);
    expect(switches([0, 0, 1, 1, 0])).toBe(2);
  });
});

describe("solver and help", () => {
  it("counts every order", () => {
    const p = readPuzzle("AaBb RR R");
    expect(orders(p)).toBe(3);
    expect(createSolver(p).wins(startState(p))).toBe(1);
    expect(par(p)).toBe(1);
  });

  it("rewinds to the last moment that could still work, and costs points", () => {
    const back = rollback(play("AaBb RR R", [0, 1, 0]))!;
    expect(back.undone).toBe(2);
    expect(back.play.order).toEqual([0]);
    expect(back.next).toBe(0);
    expect(score(back.play)).toBe(MAX_SCORE - HELP_COST);
  });

  it("lets you rewind for free, but not a finished puzzle", () => {
    expect(rewind(play("AaBb RR R", [1, 0, 0]), 1)).toEqual(play("AaBb RR R", [1]));
    const done = play("AaBb RR R", [0, 0, 1]);
    expect(rewind(done, 0)).toBe(done);
    expect(take(done, 0)).toBe(done);
  });

  it("solves from any point by following hints", () => {
    let game: Play = { puzzle: dailyPuzzle("mutex", "2027-01-05"), order: [2, 2, 2, 1, 0], help: 0 };
    for (let i = 0; i < 20 && !isDone(game); i++) {
      const back = rollback(game)!;
      game = take(back.play, back.next);
    }
    expect(isDone(game)).toBe(true);
  });
});

describe("the puzzle pools", () => {
  const all = MODE_KEYS.flatMap(m => [...PUZZLES[m].daily, ...PUZZLES[m].practice].map(text => [m, text] as const));

  it("has enough, all different, and keeps practice apart from the dailies", () => {
    for (const m of MODE_KEYS) {
      expect(PUZZLES[m].daily.length).toBe(180);
      expect(PUZZLES[m].practice.length).toBeGreaterThanOrEqual(60);
    }
    expect(new Set(all.map(([, text]) => text)).size).toBe(all.length);
  });

  it.each(MODE_KEYS)("%s: solvable, hard to luck into, and nobody gets home alone", mode => {
    for (const [, text] of all.filter(([m]) => m === mode)) {
      const p = readPuzzle(text);
      expect(writePuzzle(p), text).toBe(text);
      expect(p.gates.length, text).toBe(mode === "mutex" ? 1 : 0);
      const solver = createSolver(p);
      const order = solver.solve(startState(p), null)!;
      expect(isSolved(p, run(p, order).at(-1)!), text).toBe(true);
      expect(switches(order), text).toBeGreaterThanOrEqual(3);
      expect(solver.wins(startState(p)) / orders(p), text).toBeLessThanOrEqual(0.06);
      p.threads.forEach((t, i) => expect(alone(p, i).end, text).not.toBe(t.port));
    }
  });

  it("can't be solved in Mutex without opening the gate", () => {
    for (const text of PUZZLES.mutex.daily.slice(0, 60)) expect(rate(readPuzzle(text)), text).not.toBeNull();
  });

  it("keeps practice puzzles solvable when they're mirrored or turned", () => {
    for (const m of MODE_KEYS) {
      const p = readPuzzle(PUZZLES[m].practice[0]!);
      const order = lastGood(p, [])!.solution;
      for (const q of [mirror(p), transpose(p), mirror(transpose(p))]) expect(isSolved(q, run(q, order).at(-1)!)).toBe(true);
      expect(par(practicePuzzle(m, () => 0.3))).toBeLessThan(Infinity);
    }
  });

  it("doesn't repeat a daily for 180 days, and is the same for everyone", () => {
    const launch = GAMES["race-condition"].launchDay;
    for (const m of MODE_KEYS) {
      const days = Array.from({ length: 180 }, (_, i) => writePuzzle(dailyPuzzle(m, addDays(launch, i))));
      expect(new Set(days).size).toBe(180);
      expect(writePuzzle(dailyPuzzle(m, launch))).toBe(days[0]);
    }
  });
});
