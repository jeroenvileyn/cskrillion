// Motion for the reveal: how deep an answer sinks, and where it is at a given moment.
// Position is measured in zones: 0 is the surface, 1 is Hello World, 6 is Zero-Day.
import { TIERS } from "../../shared/tiers";
import type { TierKey } from "../../shared/types";

/** Shallowest first, the order the bug falls through them. */
export const LAYERS = [...TIERS].reverse();

const ZONE_MS = 620;
/** 0 = constant speed, 1 = full stop in every layer. Each layer should feel like it could be the last. */
const HESITATION = 0.92;

/** A timeout never leaves the surface. */
export function depthOf(tier: TierKey | "miss"): number {
  return LAYERS.findIndex(l => l.key === tier) + 1;
}

export function positionAt(elapsedMs: number, depth: number): number {
  const x = Math.min(Math.max(elapsedMs, 0) / ZONE_MS, depth);
  if (x === depth) return depth;
  return x - (HESITATION * Math.sin(2 * Math.PI * x)) / (2 * Math.PI);
}

/** Points shown on the counter; exact whenever the position is a whole layer. */
export function pointsAt(position: number): number {
  const value = (zone: number) => LAYERS[zone - 1]?.points ?? 0;
  const zone = Math.min(Math.floor(position), LAYERS.length);
  const next = Math.min(zone + 1, LAYERS.length);
  return Math.round(value(zone) + (value(next) - value(zone)) * (position - zone));
}
