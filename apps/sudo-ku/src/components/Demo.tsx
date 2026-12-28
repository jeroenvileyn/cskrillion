import { useEffect, useMemo, useRef, useState } from "react";
import { clueMarks } from "@shared/sudo-ku/grid";
import { readPuzzle } from "@shared/sudo-ku/notation";
import { explain } from "@shared/sudo-ku/play";
import { applyStep, solve } from "@shared/sudo-ku/solver";
import { prefersStill } from "../session";
import { Grid } from "./Grid";

/** Not one of the game's puzzles. */
const PUZZLE = readPuzzle("2301102332100132 0101330100302232");
const STEP_MS = 2600;

/** A small grid that solves itself and says why, while it's on screen. */
export function Demo() {
  const script = useMemo(() => {
    let marks = clueMarks(PUZZLE);
    const frames = [{ marks, cells: [] as number[], text: "Half a clue is still a clue." }];
    for (const step of solve(PUZZLE.size, marks) ?? []) {
      const text = explain(PUZZLE.size, marks, step);
      marks = applyStep(marks, step);
      frames.push({ marks, cells: step.sets.map(s => s.cell), text });
    }
    return [...frames, { marks, cells: [], text: "Permission granted." }];
  }, []);
  const [at, setAt] = useState(0);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)));
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible || prefersStill()) return;
    const id = setTimeout(() => setAt(n => (n + 1) % script.length), STEP_MS);
    return () => clearTimeout(id);
  }, [at, visible, script]);

  const frame = script[at]!;
  return (
    <div ref={root} className={at === script.length - 1 ? "sk-demo is-solved" : "sk-demo"} aria-hidden="true">
      <Grid size={PUZZLE.size} marks={frame.marks} clue={PUZZLE.clue} hinted={frame.cells} />
      <p>{frame.text}</p>
    </div>
  );
}
