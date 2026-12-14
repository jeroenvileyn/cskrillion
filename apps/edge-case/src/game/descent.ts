// Motion for the reveal: how deep an answer sinks, and where it is at a given moment.
// Position is measured in layers: 0 is the surface, 1 is Hello World, 6 is Zero-Day.
import { TIERS } from "@shared/edge-case/tiers";
import type { TierKey } from "@shared/edge-case/types";

/** Shallowest first, the order the bug falls through them. */
export const LAYERS = [...TIERS].reverse() as readonly ((typeof TIERS)[number] & { key: TierKey })[];

/** Distance from the top of a layer to the resting bug. The question page hangs it here too, so it falls from where it was. */
export const ANCHOR_PX = 150;

const LAYER_MS = 680;
/** 0 = constant speed, 1 = full stop in every layer. Each layer should feel like it could be the last. */
const HESITATION = 0.92;
const TUG_MS = 900;

/** A timeout never leaves the surface. */
export function depthOf(tier: TierKey | "miss"): number {
  return LAYERS.findIndex(l => l.key === tier) + 1;
}

export function durationOf(depth: number): number {
  return depth === 0 ? TUG_MS : depth * LAYER_MS;
}

export function positionAt(elapsedMs: number, depth: number): number {
  const t = Math.max(elapsedMs, 0);
  if (t >= durationOf(depth)) return depth;
  // A timeout: the bug drops a little and the thread yanks it back.
  if (depth === 0) return 0.2 * Math.sin((Math.PI * t) / TUG_MS);
  const x = t / LAYER_MS;
  return x - (HESITATION * Math.sin(2 * Math.PI * x)) / (2 * Math.PI);
}

/** Points shown on the counter; exact whenever the position is a whole layer. */
export function pointsAt(position: number): number {
  const value = (layer: number) => LAYERS[layer - 1]?.points ?? 0;
  const layer = Math.min(Math.floor(position), LAYERS.length);
  const next = Math.min(layer + 1, LAYERS.length);
  return Math.round(value(layer) + (value(next) - value(layer)) * (position - layer));
}

export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
