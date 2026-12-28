/** A pixel-art picture. Every "." is an empty square, every letter a filled one in that palette colour. */
export interface Picture {
  id: string;
  title: string;
  /** Shown under the title once it's solved. */
  quip: string;
  /** Square: as many rows as each row has letters. */
  rows: readonly string[];
  scene: Scene;
}

/** What's behind a finished picture; colours are in render.ts. */
export type Scene = "plain" | "night" | "dusk" | "sky" | "sea" | "meadow" | "room";

/** The colours pictures are drawn in. The puzzle itself is one colour; these appear when it's solved. */
export const PALETTE: Record<string, string> = {
  r: "#ff4d5e", // red
  o: "#ff9447", // orange
  y: "#ffd34d", // yellow
  g: "#4fd37a", // green
  d: "#1f8f5a", // dark green
  b: "#4a8dff", // blue
  c: "#86dcff", // light blue
  p: "#a978ff", // purple
  k: "#ff8ad1", // pink
  w: "#f4f7fb", // white
  s: "#b3c0cf", // silver
  t: "#66758a", // slate
  m: "#a8683c", // brown
  a: "#eec28c", // sand
  x: "#10151d" // black
};

/** Drawn as one string, rows separated by "/" or line breaks. */
export function picture(id: string, title: string, quip: string, art: string, scene: Scene = "plain"): Picture {
  return { id, title, quip, rows: art.trim().split(/\s*[/\n]\s*/), scene };
}
