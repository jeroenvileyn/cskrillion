import { describe, expect, it } from "vitest";
import { TIERS } from "../shared/tiers";
import { depthOf, LAYERS, pointsAt, positionAt } from "../src/game/descent";

describe("descent", () => {
  it("sinks deeper for rarer tiers and stays at the surface on a timeout", () => {
    expect(depthOf("miss")).toBe(0);
    expect(LAYERS.map(l => depthOf(l.key))).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("only ever moves down, and stops exactly on the target layer", () => {
    let last = 0;
    for (let ms = 0; ms <= 5000; ms += 16) {
      const p = positionAt(ms, 6);
      expect(p).toBeGreaterThanOrEqual(last);
      last = p;
    }
    expect(last).toBe(6);
    expect(positionAt(60_000, 2)).toBe(2);
    expect(positionAt(0, 0)).toBe(0);
  });

  it("lands on the score of the tier", () => {
    for (const t of TIERS) expect(pointsAt(depthOf(t.key))).toBe(t.points);
    expect(pointsAt(0)).toBe(0);
  });
});
