// Spot the Bug content and scoring checks.
import { describe, expect, it } from "vitest";
import { addDays, cyclePick } from "../shared/daily";
import { GAMES } from "../shared/games";
import { bugLines, codeLines, dailySnippets, MAX_TRIES, MODE_KEYS, ROUNDS } from "../shared/spot-the-bug/daily";
import { scoreRound } from "../shared/spot-the-bug/scoring";
import { SNIPPETS } from "../shared/spot-the-bug/snippets";

const normalize = (line: string) => line.replace(/\s+/g, "");

describe("snippets", () => {
  it("have unique ids", () => {
    expect(new Set(SNIPPETS.map(s => s.id)).size).toBe(SNIPPETS.length);
  });

  it("have enough of each kind for a week without repeats", () => {
    for (const kind of ["security", "logic"] as const) {
      expect(SNIPPETS.filter(s => s.kind === kind).length, kind).toBeGreaterThanOrEqual(ROUNDS * 5);
    }
  });

  for (const s of SNIPPETS) {
    it(`${s.id}: every bug marker matches exactly one line`, () => {
      const lines = codeLines(s);
      const marks = Array.isArray(s.bug) ? s.bug : [s.bug];
      for (const mark of marks) {
        expect(lines.filter(l => l.includes(mark)), `"${mark}"`).toHaveLength(1);
      }
      expect(bugLines(s)).toHaveLength(marks.length);
    });

    it(`${s.id}: is a sensible size, and the bug line can't be confused with another`, () => {
      const lines = codeLines(s);
      expect(lines.length).toBeGreaterThanOrEqual(4);
      expect(lines.length).toBeLessThanOrEqual(20);
      expect(Math.max(...lines.map(l => l.length))).toBeLessThanOrEqual(110);
      for (const n of bugLines(s)) {
        const text = normalize(lines[n - 1]!);
        expect(text.length).toBeGreaterThan(0);
        expect(lines.filter(l => normalize(l) === text)).toHaveLength(1);
      }
      expect(s.explanation.length).toBeGreaterThan(30);
      if (s.kind === "security") expect(s.cwe).toMatch(/^CWE-\d+$/);
    });
  }
});

describe("daily selection", () => {
  const launch = GAMES["spot-the-bug"].launchDay;

  it("gives five distinct snippets of the right kind every day", () => {
    for (let d = 0; d < 60; d++) {
      const day = addDays(launch, d);
      for (const mode of MODE_KEYS) {
        const picked = dailySnippets(mode, day);
        expect(picked, `${mode} ${day}`).toHaveLength(ROUNDS);
        expect(new Set(picked.map(s => s.id)).size).toBe(ROUNDS);
        if (mode !== "mixed") expect(picked.every(s => s.kind === mode)).toBe(true);
        else expect(picked.map(s => s.kind)).toEqual(["security", "logic", "security", "logic", "security"]);
      }
    }
  });

  it("is the same for everyone on a day", () => {
    expect(dailySnippets("mixed", "2026-12-20").map(s => s.id)).toEqual(dailySnippets("mixed", "2026-12-20").map(s => s.id));
  });

  it("doesn't repeat a snippet until the pool is used up", () => {
    const pool = SNIPPETS.filter(s => s.kind === "security");
    const days = Math.floor(pool.length / ROUNDS);
    const seen = new Set<string>();
    for (let d = 0; d < days; d++) {
      for (const s of dailySnippets("security", addDays(launch, d))) {
        expect(seen.has(s.id), `${s.id} on day ${d}`).toBe(false);
        seen.add(s.id);
      }
    }
  });

  it("cyclePick never repeats within a day, even across a reshuffle", () => {
    const pool = Array.from({ length: 7 }, (_, i) => i);
    for (let d = 0; d < 50; d++) expect(new Set(cyclePick(pool, 5, d, "t")).size).toBe(5);
  });
});

describe("scoring", () => {
  const s = SNIPPETS[0]!;
  const bug = bugLines(s)[0]!;
  const wrong = codeLines(s).map((_, i) => i + 1).filter(n => !bugLines(s).includes(n));

  it("pays 100 / 50 / 20 / 0 by try", () => {
    expect(scoreRound(s, [bug]).points).toBe(100);
    expect(scoreRound(s, [wrong[0]!, bug]).points).toBe(50);
    expect(scoreRound(s, [wrong[0]!, wrong[1]!, bug]).points).toBe(20);
    expect(scoreRound(s, wrong.slice(0, MAX_TRIES))).toMatchObject({ points: 0, tries: 0, square: "🟥" });
  });

  it("stops counting at the right line and after three tries", () => {
    expect(scoreRound(s, [bug, wrong[0]!]).clicks).toEqual([bug]);
    expect(scoreRound(s, [...wrong.slice(0, 3), bug]).points).toBe(0);
  });
});
