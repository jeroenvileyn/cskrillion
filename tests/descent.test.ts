import { describe, expect, it } from "vitest";
import { TIERS } from "../shared/edge-case/tiers";
import { depthOf, durationOf, LAYERS, pointsAt, positionAt } from "../apps/edge-case/src/game/descent";

describe("descent", () => {
  it("sinks deeper for rarer tiers and stays at the surface on a timeout", () => {
    expect(depthOf("miss")).toBe(0);
    expect(LAYERS.map(l => depthOf(l.key))).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("only ever moves down, and stops exactly on the target layer", () => {
    let last = 0;
    for (let ms = 0; ms <= durationOf(6) + 100; ms += 16) {
      const p = positionAt(ms, 6);
      expect(p).toBeGreaterThanOrEqual(last);
      last = p;
    }
    expect(last).toBe(6);
    expect(positionAt(60_000, 2)).toBe(2);
  });

  it("yanks a timeout back to the surface without reaching a layer", () => {
    for (let ms = 0; ms <= durationOf(0); ms += 16) expect(positionAt(ms, 0)).toBeLessThan(0.5);
    expect(positionAt(durationOf(0), 0)).toBe(0);
  });

  it("lands on the score of the tier", () => {
    for (const t of TIERS) expect(pointsAt(depthOf(t.key))).toBe(t.points);
    expect(pointsAt(0)).toBe(0);
  });
});
