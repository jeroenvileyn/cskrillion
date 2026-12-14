// Checks Edge Case's daily selection: right themes, the same for everyone, no repeats until a pool is used up.
import { describe, expect, it } from "vitest";
import { addDays } from "../shared/daily";
import { dailyPrompts, MODE_KEYS, ROUNDS } from "../shared/edge-case/daily";
import { PROMPTS } from "../shared/edge-case/prompts";
import { GAMES } from "../shared/games";

describe("edge case daily selection", () => {
  const launch = GAMES["edge-case"].launchDay;

  it("gives seven distinct prompts of the right theme every day", () => {
    for (let d = 0; d < 60; d++) {
      const day = addDays(launch, d);
      for (const mode of MODE_KEYS) {
        const picked = dailyPrompts(mode, day);
        expect(picked, `${mode} ${day}`).toHaveLength(ROUNDS);
        expect(new Set(picked.map(p => p.id)).size).toBe(ROUNDS);
        if (mode !== "combined") expect(picked.every(p => p.theme === mode)).toBe(true);
        else expect(picked.map(p => p.theme)).toEqual(["cyber", "software", "cyber", "software", "cyber", "software", "cyber"]);
      }
    }
  });

  it("is the same for everyone on a day", () => {
    expect(dailyPrompts("combined", "2026-12-20").map(p => p.id)).toEqual(dailyPrompts("combined", "2026-12-20").map(p => p.id));
  });

  it("doesn't repeat a prompt until its theme's pool is used up", () => {
    for (const mode of ["cyber", "software"] as const) {
      const days = Math.floor(PROMPTS.filter(p => p.theme === mode).length / ROUNDS);
      const seen = new Set<string>();
      for (let d = 0; d < days; d++) {
        for (const p of dailyPrompts(mode, addDays(launch, d))) {
          expect(seen.has(p.id), `${p.id} on day ${d}`).toBe(false);
          seen.add(p.id);
        }
      }
    }
  });
});
