import { useEffect, useMemo, useState } from "react";
import { prefersStill } from "@core/session";
import { nextStep, type Cell } from "@shared/bitmap/logic";
import { blank, puzzleOf } from "@shared/bitmap/play";
import { DEMO } from "../demoPicture";
import { Board } from "./Board";

const STEP_MS = 650;
const HOLD_MS = 3200;

/** Solves the example line by line, the way a player would, and lights it up. Decorative. */
export function Demo() {
  const puzzle = useMemo(() => puzzleOf(DEMO), []);
  const frames = useMemo(() => {
    const out: Cell[][] = [blank(puzzle.size)];
    for (let step = nextStep(out[0]!, puzzle.clues, puzzle.size); step; step = nextStep(out.at(-1)!, puzzle.clues, puzzle.size)) {
      const cells = out.at(-1)!.slice();
      for (const { square, value } of step.found) cells[square] = value;
      out.push(cells);
    }
    return out;
  }, [puzzle]);
  const end = frames.length - 1;
  const [frame, setFrame] = useState(() => (prefersStill() ? end : 0));

  useEffect(() => {
    if (prefersStill()) return;
    const id = setTimeout(() => setFrame(f => (f >= end ? 0 : f + 1)), frame >= end ? HOLD_MS : STEP_MS);
    return () => clearTimeout(id);
  }, [frame, end]);

  const done = frame >= end;
  return (
    <div aria-hidden="true">
      <Board puzzle={puzzle} cells={frames[frame]!} picture={done ? DEMO : undefined} sweep={done && !prefersStill()} />
    </div>
  );
}
