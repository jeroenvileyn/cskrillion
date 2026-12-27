// Merge Conflict: the rules, the solver, and every board in the pools.
import { describe, expect, it } from "vitest";
import { addDays } from "../shared/daily";
import { GAMES } from "../shared/games";
import { applyMove, isSolved, isStuck, judge, playMoves, tileCount, tileLabel } from "../shared/merge-conflict/board";
import { BOARDS } from "../shared/merge-conflict/boards";
import { dailyBoard, MODE_KEYS, practiceBoard } from "../shared/merge-conflict/daily";
import { readBoard, writeBoard } from "../shared/merge-conflict/notation";
import { HELP_COST, isDone, MAX_SCORE, MIN_SCORE, move, restart, rollback, score, squares, undo, type Play } from "../shared/merge-conflict/play";
import { solve } from "../shared/merge-conflict/solver";

const play = (text: string): Play => ({ start: readBoard(text), moves: [], help: 0 });

describe("merging", () => {
  it("adds equal neighbours up on the tile you drop on and leaves a gap", () => {
    expect(writeBoard(applyMove(readBoard("4 4/2 8"), { from: 0, to: 1 })!)).toBe(". 8/2 8");
  });

  it("lets a patch merge with any number, in either direction", () => {
    expect(writeBoard(applyMove(readBoard("5 +3"), { from: 0, to: 1 })!)).toBe(". 8");
    expect(writeBoard(applyMove(readBoard("5 +3"), { from: 1, to: 0 })!)).toBe("8 .");
    expect(writeBoard(applyMove(readBoard("5 x4"), { from: 1, to: 0 })!)).toBe("20 .");
  });

  it("says why a merge isn't allowed", () => {
    const reason = (text: string, from: number, to: number) => {
      const v = judge(readBoard(text), { from, to });
      return v.ok ? "ok" : v.reason;
    };
    expect(reason("4 1/1 4", 0, 3)).toBe("apart");
    expect(reason("4 . 4", 0, 2)).toBe("apart");
    expect(reason("4 2/2 4", 1, 2)).toBe("apart"); // the end of one row and the start of the next
    expect(reason("4 8", 0, 1)).toBe("different");
    expect(reason("+2 x3", 0, 1)).toBe("patches");
    expect(reason("4 .", 0, 1)).toBe("empty");
  });

  it("knows solved from stuck", () => {
    expect(isSolved(readBoard("8 ."))).toBe(true);
    expect(isStuck(readBoard("8 ."))).toBe(false);
    expect(isStuck(readBoard("8 . 8"))).toBe(true);
    expect(isStuck(readBoard("8 8 1"))).toBe(false);
  });
});

describe("getting unstuck", () => {
  // Merging the fours to the right strands the first 8.
  const stuck = move(play("8 4 4"), { from: 1, to: 2 });

  it("goes back to the last board that can be finished, and costs points", () => {
    const back = rollback(stuck)!;
    expect(back.undone).toBe(1);
    expect(back.play.moves).toEqual([]);
    expect(back.next).toEqual({ from: 2, to: 1 });
    expect(score(back.play)).toBe(MAX_SCORE - HELP_COST);
  });

  it("keeps good moves when rolling back", () => {
    const start = move(play("2 2 8 4 4"), { from: 3, to: 4 });
    expect(rollback(start)).toBeNull(); // could never be finished at all
    const good = move(play("1 1 2 4 8"), { from: 0, to: 1 });
    expect(rollback(good)).toMatchObject({ undone: 0, next: { from: 1, to: 2 } });
  });

  it("undoes and restarts for free, but not once the board is finished", () => {
    expect(undo(stuck)).toEqual(play("8 4 4"));
    expect(restart(stuck)).toEqual(play("8 4 4"));
    const done = move(play("4 4"), { from: 0, to: 1 });
    expect(isDone(done)).toBe(true);
    expect(undo(done)).toBe(done);
    expect(restart(done)).toBe(done);
  });

  it("never scores below the minimum and always shows five squares", () => {
    expect(score({ ...stuck, help: 50 })).toBe(MIN_SCORE);
    expect([...squares({ ...stuck, help: 0 })]).toEqual(Array(5).fill("🟩"));
    expect([...squares({ ...stuck, help: 2 })].join("")).toBe("🟩🟩🟩🟨🟨");
    expect([...squares({ ...stuck, help: 50 })]).toHaveLength(5);
  });
});

describe.each(MODE_KEYS)("%s boards", mode => {
  const { daily, practice } = BOARDS[mode];
  const all = [...daily, ...practice];

  it("are all different, and practice never holds a daily", () => {
    expect(new Set(all).size).toBe(all.length);
    expect(daily.length).toBe(180);
    expect(practice.length).toBeGreaterThanOrEqual(50);
  });

  it("read back exactly as written", () => {
    for (const text of all) expect(writeBoard(readBoard(text))).toBe(text);
  });

  // In groups, because solving hundreds of big boards takes a while on a slow machine.
  const GROUP = 40;
  const groups = Array.from({ length: Math.ceil(all.length / GROUP) }, (_, i) => i * GROUP);
  it.each(groups)("can be finished (from board %i)", { timeout: 20_000 }, from => {
    for (const text of all.slice(from, from + GROUP)) {
      const board = readBoard(text);
      const solution = solve(board);
      expect(solution, text).not.toBeNull();
      expect(solution).toHaveLength(tileCount(board) - 1);
      expect(isSolved(playMoves(board, solution!).at(-1)!), text).toBe(true);
    }
  });

  it("don't repeat as dailies until the pool is used up", () => {
    const launch = GAMES["merge-conflict"].launchDay;
    const seen = Array.from({ length: daily.length }, (_, i) => writeBoard(dailyBoard(mode, addDays(launch, i))));
    expect(new Set(seen).size).toBe(daily.length);
    expect(dailyBoard(mode, launch)).toEqual(dailyBoard(mode, launch));
  });

  it("keep the same tiles when a practice board is mirrored or flipped", () => {
    const tiles = (text: string) => readBoard(text).cells.map(t => (t ? tileLabel(t) : ".")).sort().join();
    const turned = practiceBoard(mode, () => 0.4);
    const straight = readBoard(practice[Math.floor(0.4 * practice.length)]!);
    expect(writeBoard(turned)).not.toBe(writeBoard(straight));
    expect(tiles(writeBoard(turned))).toBe(tiles(writeBoard(straight)));
    expect(solve(turned)).not.toBeNull();
  });
});
