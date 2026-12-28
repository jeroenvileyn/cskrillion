import { useEffect, useMemo, useRef, useState } from "react";
import { run, type Puzzle } from "@shared/race-condition/rules";
import { prefersStill } from "../session";
import { Board } from "./Board";
import { Trace } from "./Trace";

interface Props {
  puzzle: Puzzle;
  order: readonly number[];
  /** Milliseconds per turn. */
  pace?: number;
  trace?: boolean;
}

const HOLD_MS = 2200;

/** Plays a schedule on a loop, but only while it's on screen. Decorative: hidden from screen readers. */
export function Replay({ puzzle, order, pace = 700, trace }: Props) {
  const states = useMemo(() => run(puzzle, order), [puzzle, order]);
  const end = states.length - 1;
  const [turn, setTurn] = useState(() => (prefersStill() ? end : 0));
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)));
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || prefersStill()) return;
    const id = setTimeout(() => setTurn(t => (t >= end ? 0 : t + 1)), turn >= end ? HOLD_MS : pace);
    return () => clearTimeout(id);
  }, [turn, end, pace, visible]);

  const sofar = useMemo(() => states.slice(0, turn + 1), [states, turn]);
  return (
    <div ref={root} className="rc-replay" aria-hidden="true">
      <Board puzzle={puzzle} states={sofar} last={turn > 0 ? order[turn - 1] : undefined} />
      {trace && <Trace puzzle={puzzle} states={states} order={order.slice(0, turn)} />}
    </div>
  );
}
