// Bitmap: the nonogram rules, hints, and every picture in the pools.
import { describe, expect, it } from "vitest";
import { DEMOS } from "../apps/bitmap/src/demoPictures";
import { addDays } from "../shared/daily";
import { GAMES } from "../shared/games";
import { dailyPicture, MODE_KEYS, PICTURES, practicePicture, SIZES } from "../shared/bitmap/daily";
import { CROSSED, FILLED, isSolved, runs, solve, study, UNKNOWN, type Cell } from "../shared/bitmap/logic";
import { blank, hint, paint, puzzleOf, strokeSquares } from "../shared/bitmap/play";
import { artSize, mainColour, renderArt } from "../shared/bitmap/render";
import { PALETTE, picture } from "../shared/bitmap/types";

const cells = (text: string) => [...text.replaceAll("/", "")].map(c => (c === "#" ? FILLED : c === "x" ? CROSSED : UNKNOWN) as Cell);
const all = MODE_KEYS.flatMap(mode => PICTURES[mode].map(p => ({ mode, p })));

describe("clues and lines", () => {
  it("counts runs of filled squares", () => {
    expect(runs([true, true, false, true])).toEqual([2, 1]);
    expect(runs([false, false])).toEqual([]);
  });

  it("finds what's the same in every arrangement", () => {
    const row = (clue: number[], known: string) => {
      const size = known.length;
      const clues = { rows: [clue, ...Array<number[]>(size - 1).fill([])], cols: Array<number[]>(size).fill([]) };
      const board = [...cells(known), ...blank(size).slice(size)] as Cell[];
      const { found, options } = study(board, clues, { kind: "row", index: 0 }, size);
      const out = [...known];
      for (const f of found) out[f.square] = f.value === FILLED ? "#" : "x";
      return `${out.join("")} ${options}`;
    };
    expect(row([4], "?????")).toBe("?###? 2");
    expect(row([2, 2], "?????")).toBe("##x## 1");
    expect(row([1], "??#??")).toBe("xx#xx 1");
    expect(row([], "?????")).toBe("xxxxx 1");
    expect(row([3], "x????")).toBe("x?##? 2");
    expect(row([1, 1], "#????")).toBe("#x??? 3");
    expect(row([1, 2], "????#")).toBe("??x## 2");
    expect(row([5], "x????")).toBe("x???? 0");
  });
});

describe("painting", () => {
  it("draws straight strokes along the longer side", () => {
    expect(strokeSquares(0, 3, 5)).toEqual([0, 1, 2, 3]);
    expect(strokeSquares(3, 1, 5)).toEqual([3, 2, 1]);
    expect(strokeSquares(0, 11, 5)).toEqual([0, 5, 10]);
    expect(strokeSquares(7, 7, 5)).toEqual([7]);
  });

  it("fills without wiping crosses, and erases when it starts on the same mark", () => {
    expect(paint(cells("??x?"), [0, 1, 2, 3], FILLED)).toEqual(cells("##x#"));
    expect(paint(cells("##x#"), [0, 1, 2, 3], FILLED)).toEqual(cells("??x?"));
    expect(paint(cells("#x"), [0], CROSSED)).toEqual(cells("xx"));
  });
});

describe("hints", () => {
  const puzzle = puzzleOf(picture("t", "", "", "ggggg/g..../ggggg/....g/ggggg"));

  it("clears mistakes first, both kinds", () => {
    const h = hint(puzzle, cells("x????/?#???/?????/?????/?????"))!;
    expect(h.kind).toBe("fix");
    expect(h.squares).toEqual([0, 6]);
    expect(h.cells).toEqual(blank(5));
  });

  it("otherwise gives the easiest line, and only true squares", () => {
    const h = hint(puzzle, blank(5))!;
    expect(h).toMatchObject({ kind: "step", step: { line: { kind: "row", index: 0 }, options: 1 } });
    expect(h.cells.slice(0, 5)).toEqual(cells("#####"));
  });

  it("can finish every picture on its own", () => {
    for (const { p } of all) {
      const puz = puzzleOf(p);
      let board = blank(puz.size);
      for (let n = 0; !isSolved(board, puz.clues, puz.size); n++) {
        const h = hint(puz, board);
        expect(h?.kind, p.id).toBe("step");
        expect(n, p.id).toBeLessThan(200);
        board = h!.cells;
      }
    }
  });
});

describe("pictures", () => {
  it("have unique ids and drawings", () => {
    expect(new Set(all.map(a => a.p.id)).size).toBe(all.length);
    expect(new Set(all.map(a => a.p.rows.join("/").replace(/[a-z]/g, "#"))).size).toBe(all.length);
  });

  it.each(all.map(a => [a.p.id, a] as const))("%s is well drawn and solvable without guessing", (_, { mode, p }) => {
    const size = SIZES[mode];
    expect(p.rows).toHaveLength(size);
    for (const row of p.rows) expect(row).toHaveLength(size);
    for (const c of p.rows.join("")) expect(c === "." || c in PALETTE, c).toBe(true);
    expect(p.title && p.quip).toBeTruthy();
    const { solution, clues } = puzzleOf(p);
    expect(solve(clues, size)).toEqual(solution.map(on => (on ? FILLED : CROSSED)));
  });

  it("includes solvable examples on the home page", () => {
    for (const demo of DEMOS) {
      const { solution, clues, size } = puzzleOf(demo);
      expect(solve(clues, size), demo.id).toEqual(solution.map(on => (on ? FILLED : CROSSED)));
    }
  });
});

describe("finished art", () => {
  const p = picture("t", "", "", "...../.rrr./.r.r./.rrr./.....", "night");
  const art = renderArt(p);
  const at = (x: number, y: number) => [...art.slice((y * 7 + x) * 4, (y * 7 + x) * 4 + 3)];
  const light = (x: number, y: number) => at(x, y).reduce((a, b) => a + b);

  it("has a pixel of scenery all around and is fully opaque", () => {
    expect(artSize(p)).toBe(7);
    expect(art).toHaveLength(7 * 7 * 4);
    for (let i = 3; i < art.length; i += 4) expect(art[i]).toBe(255);
  });

  it("is lit from above and has darker holes than its surroundings", () => {
    expect(light(2, 2)).toBeGreaterThan(light(2, 3));
    expect(light(2, 3)).toBeGreaterThan(light(2, 4));
    expect(light(3, 3)).toBeLessThan(light(0, 3));
  });

  it("glows in a colour of its own", () => {
    expect(mainColour(picture("t", "", "", "wwwww/wwwww/wwwww/wwwww/.rrr."))).toBe(PALETTE.r);
    expect(mainColour(picture("t", "", "", "wwwww"))).toBe(PALETTE.w);
  });
});

describe.each(MODE_KEYS)("%s dailies", mode => {
  const launch = GAMES.bitmap.launchDay;

  it("don't repeat until every picture has been used", () => {
    const ids = PICTURES[mode].map((_, i) => dailyPicture(mode, addDays(launch, i)).id);
    expect(new Set(ids).size).toBe(PICTURES[mode].length);
  });

  it("aren't given away by practice, which prefers pictures you haven't solved", () => {
    const soon = Array.from({ length: 8 }, (_, i) => dailyPicture(mode, addDays(launch, i)).id);
    const open = PICTURES[mode].filter(p => !soon.includes(p.id));
    const solved = new Set(open.slice(1).map(p => p.id));
    for (const r of [0, 0.3, 0.6, 0.99]) {
      expect(soon).not.toContain(practicePicture(mode, new Set(), launch, () => r).id);
      expect(practicePicture(mode, solved, launch, () => r).id).toBe(open[0]!.id);
    }
    expect(practicePicture(mode, new Set(PICTURES[mode].map(p => p.id)), launch, () => 0)).toBeDefined();
  });
});
