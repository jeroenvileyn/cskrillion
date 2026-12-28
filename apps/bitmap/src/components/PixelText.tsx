/** Just the letters the game needs, nine rows high; the last two hang below the line. */
const LETTERS: Record<string, string> = {
  B: "####./#...#/#...#/####./#...#/#...#/####.",
  i: "#/./#/#/#/#/#",
  t: ".#./###/.#./.#./.#./.#./.##",
  m: "/../##.#./#.#.#/#.#.#/#.#.#/#.#.#",
  a: "/../.###/#..#/#..#/#..#/.###",
  p: "/../###./#..#/#..#/#..#/###./#.../#...",
  "?": ".###./#...#/....#/..##./..#../...../..#.."
};
const SQUARE = 0.92;

/** Text drawn in squares, in the current text colour. Decorative: put the real text next to it. */
export function PixelText({ text, rows = 9 }: { text: string; rows?: 7 | 9 }) {
  let width = 0;
  let path = "";
  for (const char of text) {
    const lines = LETTERS[char]!.split("/");
    lines.forEach((line, y) =>
      [...line].forEach((c, x) => {
        if (c === "#") path += `M${width + x} ${y}h${SQUARE}v${SQUARE}h-${SQUARE}z`;
      })
    );
    width += Math.max(...lines.map(l => l.length)) + 1;
  }
  return (
    <svg className="pixel-text" viewBox={`0 0 ${width - 1} ${rows}`} aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
