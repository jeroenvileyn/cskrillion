import { useEffect, useMemo, useRef, useState } from "react";
import { prefersStill } from "@core/session";
import { nextStep, type Cell } from "@shared/bitmap/logic";
import { blank, puzzleOf } from "@shared/bitmap/play";
import { DEMOS } from "../demoPictures";
import { Board } from "./Board";

const STEP_MS = 1000;
const HOLD_MS = 4500;

/** Solves the examples line by line, the way a player would, and lights them up. Decorative; rests while off screen. */
export function Demo() {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [turn, setTurn] = useState(0);
  const picture = DEMOS[turn % DEMOS.length]!;
  const puzzle = useMemo(() => puzzleOf(picture), [picture]);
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
    const observer = new IntersectionObserver(([entry]) => setVisible(entry!.isIntersecting));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersStill() || !visible) return;
    const next = () => {
      if (frame < end) return setFrame(frame + 1);
      setFrame(0);
      setTurn(turn + 1);
    };
    const id = setTimeout(next, frame >= end ? HOLD_MS : STEP_MS);
    return () => clearTimeout(id);
  }, [frame, end, turn, visible]);

  const done = frame >= end;
  return (
    <div ref={box} aria-hidden="true">
      <Board key={turn} puzzle={puzzle} cells={frames[Math.min(frame, end)]!} picture={done ? picture : undefined} sweep />
    </div>
  );
}
