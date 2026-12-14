// Checks the curated prompt data (replaces the old tools/validate.js).
import { describe, expect, it } from "vitest";
import { buildIndex, match } from "../shared/edge-case/matcher";
import { PROMPTS } from "../shared/edge-case/prompts";
import { TIER_KEYS } from "../shared/edge-case/tiers";

describe("curated prompt data", () => {
  it("has unique prompt ids", () => {
    const ids = PROMPTS.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has at least 7 prompts per theme", () => {
    for (const theme of ["cyber", "software"] as const) {
      expect(PROMPTS.filter(p => p.theme === theme).length).toBeGreaterThanOrEqual(7);
    }
  });

  for (const prompt of PROMPTS) {
    describe(prompt.id, () => {
      const index = buildIndex(prompt);

      it("has exactly one Zero-Day and no empty tier", () => {
        expect(typeof prompt.tiers.zero).toBe("string");
        for (const tier of TIER_KEYS) expect(index.answers.some(a => a.tier === tier), tier).toBe(true);
      });

      it("has no two answers that normalise to the same key", () => {
        expect(index.conflicts).toEqual([]);
      });

      it("matches every answer by its own display name", () => {
        for (const a of index.answers) {
          const r = match(prompt, index, a.display);
          expect(r.kind === "match" && r.answer === a, a.display).toBe(true);
        }
      });
    });
  }
});
