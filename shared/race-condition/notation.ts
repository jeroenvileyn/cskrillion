// Puzzles as short text: rows separated by "/", then the programs. "#" wall, "o" pad, "=" gate,
// "A" where thread A starts and "a" its port. Example: "A.b/.#./B.a RRDD LUUR".
import type { Op, Puzzle } from "./rules";

export function readPuzzle(text: string): Puzzle {
  const [map = "", ...programs] = text.split(" ");
  const rows = map.split("/");
  const cells = rows.join("");
  const all = (c: string) => [...cells].flatMap((x, i) => (x === c ? [i] : []));
  return {
    cols: rows[0]!.length,
    rows: rows.length,
    walls: all("#"),
    pads: all("o"),
    gates: all("="),
    threads: programs.map((program, i) => ({
      start: cells.indexOf("ABC"[i]!),
      port: cells.indexOf("abc"[i]!),
      program: [...program] as Op[]
    }))
  };
}

export function writePuzzle(p: Puzzle): string {
  const cells = Array<string>(p.cols * p.rows).fill(".");
  for (const i of p.walls) cells[i] = "#";
  for (const i of p.pads) cells[i] = "o";
  for (const i of p.gates) cells[i] = "=";
  p.threads.forEach((t, i) => {
    cells[t.start] = "ABC"[i]!;
    cells[t.port] = "abc"[i]!;
  });
  const rows = Array.from({ length: p.rows }, (_, y) => cells.slice(y * p.cols, (y + 1) * p.cols).join(""));
  return [rows.join("/"), ...p.threads.map(t => t.program.join(""))].join(" ");
}
