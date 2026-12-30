import { COLORS, packetOf, PORTS, SHAPES } from "@shared/firewall/packets";

/** Drawn in a 48 × 48 box; the second value is the baseline of the number. */
const SHAPE: Record<(typeof SHAPES)[number], [path: string, baseline: number]> = {
  circle: ["M24 3a21 21 0 1 0 0 42a21 21 0 1 0 0-42z", 31],
  square: ["M9 5h30a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z", 31],
  triangle: ["M21.4 4.6a3 3 0 0 1 5.2 0L46 39.5a3 3 0 0 1-2.6 4.5H4.6A3 3 0 0 1 2 39.500z", 38],
  diamond: ["M21.900 1.900a3 3 0 0 1 4.200 0L46.100 21.900a3 3 0 0 1 0 4.200L26.100 46.100a3 3 0 0 1-4.200 0L1.900 26.100a3 3 0 0 1 0-4.200z", 31]
};

/** A packet as a coloured shape with its port in it. Decorative: put the name in the text around it. */
export function Packet({ id, port = true }: { id: number; port?: boolean }) {
  const [color, shape, n] = packetOf(id);
  const [path, baseline] = SHAPE[SHAPES[shape]!];
  return (
    <svg className="fw-packet" viewBox="0 0 48 48" data-color={COLORS[color]} aria-hidden="true">
      <path d={path} />
      {port && (
        <text x="24" y={baseline}>
          {PORTS[n]}
        </text>
      )}
    </svg>
  );
}
