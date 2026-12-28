// Turns a picture into finished pixel art, one value per pixel: a dithered scene behind it, light from above,
// a shadow, and darker holes so eyes and windows read as eyes and windows. No DOM, so it can be tested.
import { seeded } from "../daily";
import { PALETTE, type Picture, type Scene } from "./types";

type RGB = readonly [number, number, number];

/** Top and bottom colour, and an optional colour for scattered specks. Dark enough for white, light enough for black. */
const SCENES: Record<Scene, { top: string; bottom: string; speck?: string }> = {
  plain: { top: "#2c3d5e", bottom: "#3d5173" },
  night: { top: "#1f2750", bottom: "#4a3f7d", speck: "#d9dcff" },
  dusk: { top: "#48306a", bottom: "#96506a" },
  sky: { top: "#2a5a8c", bottom: "#4d8db3", speck: "#a9d3ea" },
  sea: { top: "#17607a", bottom: "#143f63", speck: "#7fc8d6" },
  meadow: { top: "#2f5f7d", bottom: "#336b57" },
  room: { top: "#4b3b52", bottom: "#6d4b4d" }
};
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16);
const SHADES = 4;

const rgb = (hex: string): RGB => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as unknown as RGB;
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i]! - v) * t) as unknown as RGB;
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];

/** Pixels per side: the picture plus one of scenery all around. */
export const artSize = (picture: Picture) => picture.rows.length + 2;

/** RGBA values, row by row, for artSize × artSize pixels. */
export function renderArt(picture: Picture): Uint8ClampedArray {
  const n = artSize(picture);
  const scene = SCENES[picture.scene];
  const [top, bottom] = [rgb(scene.top), rgb(scene.bottom)];
  const letter = (x: number, y: number) => picture.rows[y - 1]?.[x - 1] ?? ".";
  const filled = (x: number, y: number) => letter(x, y) !== ".";

  // Empty pixels you can reach from the edge are outside; the rest are holes in the picture.
  const outside = new Set<number>();
  const queue: [number, number][] = [[0, 0]];
  for (let next = queue.pop(); next; next = queue.pop()) {
    const [x, y] = next;
    if (x < 0 || y < 0 || x >= n || y >= n || filled(x, y) || outside.has(y * n + x)) continue;
    outside.add(y * n + x);
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }

  const out = new Uint8ClampedArray(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let colour: RGB;
      if (filled(x, y)) {
        colour = rgb(PALETTE[letter(x, y)]!);
        if (!filled(x, y - 1)) colour = mix(colour, WHITE, 0.2);
        else if (!filled(x, y + 1)) colour = mix(colour, BLACK, 0.18);
      } else {
        const level = (y / (n - 1)) * SHADES;
        const step = Math.floor(level) + (level % 1 > DITHER[(y % 4) * 4 + (x % 4)]! ? 1 : 0);
        colour = mix(top, bottom, step / SHADES);
        const near = [-1, 0, 1].some(dy => [-1, 0, 1].some(dx => filled(x + dx, y + dy)));
        if (!outside.has(y * n + x)) colour = mix(colour, BLACK, 0.55);
        else if (filled(x - 1, y - 1)) colour = mix(colour, BLACK, 0.22);
        else if (scene.speck && n > 7 && !near && seeded(`${picture.id} ${x} ${y}`)() < 0.07) colour = mix(colour, rgb(scene.speck), 0.45);
      }
      out.set([...colour, 255], (y * n + x) * 4);
    }
  }
  return out;
}

/** The colour a picture is mostly made of, leaving out black, white and greys where possible. */
export function mainColour(picture: Picture): string {
  const count = new Map<string, number>();
  for (const c of picture.rows.join("").replaceAll(".", "")) count.set(c, (count.get(c) ?? 0) + ("xwst".includes(c) ? 0.1 : 1));
  return PALETTE[[...count].sort((a, b) => b[1] - a[1])[0]![0]]!;
}
