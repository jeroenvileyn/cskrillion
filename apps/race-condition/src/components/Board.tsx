import { useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";
import { gatesOpen, look, nextOp, THREAD_NAMES, type Op, type Puzzle, type State } from "@shared/race-condition/rules";
import { prefersStill } from "../session";
import { Daemon, ShapeOutline } from "./Daemon";
import "./board.css";

interface Props {
  puzzle: Puzzle;
  /** Every state so far; the last one is shown and the rest draw the trails. */
  states: readonly State[];
  /** The thread that took the last turn. */
  last?: number;
  /** The thread a hint points at. */
  hint?: number | null;
  /** Leave out for a board that only shows something. */
  onStep?: (thread: number) => void;
}

const VECTOR: Record<Op, [number, number]> = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
const ANGLE: Record<Op, number> = { U: -90, D: 90, L: 180, R: 0 };
/** Trails run a little beside each other, so shared stretches stay readable. */
const LANE = [-9, 0, 9];

export function Board({ puzzle, states, last, hint, onStep }: Props) {
  const { cols, rows, threads } = puzzle;
  const state = states[states.length - 1]!;
  const turn = states.length - 1;
  const open = gatesOpen(puzzle, state);
  const pieces = useRef<(HTMLElement | null)[]>([]);
  const shownTurn = useRef(turn);
  const x = (cell: number) => cell % cols;
  const y = (cell: number) => Math.floor(cell / cols);

  // A blocked step: lunge, bounce back, and shove whoever was in the way.
  useLayoutEffect(() => {
    const forward = turn === shownTurn.current + 1;
    shownTurn.current = turn;
    if (!forward || last === undefined || prefersStill()) return;
    const before = states[turn - 1]!;
    const op = nextOp(puzzle, before, last);
    const result = look(puzzle, before, last);
    if (!op || !result?.hit) return;
    const [dx, dy] = VECTOR[op];
    const push = (thread: number, frames: [number, number][]) =>
      pieces.current[thread]?.animate(
        frames.map(([by, offset]) => ({ transform: `translate(${dx * by}%, ${dy * by}%)`, offset })),
        { duration: 300, easing: "ease-out" }
      );
    push(last, [[0, 0], [24, 0.3], [-7, 0.65], [0, 1]]);
    if (result.hit === "thread") {
      const target = before.at[last]! + dx + dy * cols;
      push(before.at.indexOf(target), [[0, 0], [0, 0.25], [13, 0.5], [0, 1]]);
    }
  }, [puzzle, states, turn, last]);

  const map = useMemo(
    () => (
      <>
        {Array.from({ length: cols * rows }, (_, i) =>
          puzzle.walls.includes(i) ? (
            <g key={i} className="rc-wall" transform={`translate(${x(i) * 100} ${y(i) * 100})`}>
              <rect x="7" y="7" width="86" height="86" rx="12" />
              <path d="M24 24h52v52H24zM38 14v10M62 14v10M38 76v10M62 76v10M14 38h10M14 62h10M76 38h10M76 62h10" />
            </g>
          ) : (
            <rect key={i} className="rc-cell" x={x(i) * 100 + 4} y={y(i) * 100 + 4} width="92" height="92" rx="12" />
          )
        )}
        {puzzle.pads.map(i => (
          <g key={i} className="rc-pad" transform={`translate(${x(i) * 100} ${y(i) * 100})`}>
            <circle cx="50" cy="50" r="40" />
            <circle cx="50" cy="50" r="29" />
          </g>
        ))}
        {threads.map((t, i) => (
          <g key={i} className="rc-port" data-thread={i} transform={`translate(${x(t.port) * 100} ${y(t.port) * 100})`}>
            <rect x="4" y="4" width="92" height="92" rx="12" />
            <ShapeOutline thread={i} />
            <text x="50" y={i === 2 ? 70 : 61}>
              {THREAD_NAMES[i]}
            </text>
          </g>
        ))}
      </>
    ),
    [puzzle]
  );

  const trails = threads.map((_, i) => {
    const cells = states.map(s => s.at[i]!).filter((c, n, all) => n === 0 || c !== all[n - 1]);
    return cells.map(c => `${x(c) * 100 + 50 + LANE[i]!},${y(c) * 100 + 50 + LANE[i]!}`).join(" ");
  });

  return (
    <div className={onStep ? "rc-board live" : "rc-board"} style={{ "--cols": cols, "--rows": rows } as CSSProperties}>
      <svg className="rc-map" viewBox={`0 0 ${cols * 100} ${rows * 100}`} aria-hidden="true">
        {map}
        {puzzle.gates.map(i => (
          <g key={i} className={open ? "rc-gate open" : "rc-gate"} transform={`translate(${x(i) * 100} ${y(i) * 100})`}>
            <rect x="4" y="4" width="92" height="92" rx="12" />
            <path className="rc-bars" d="M22 14v72M41 14v72M59 14v72M78 14v72" />
          </g>
        ))}
        {trails.map((points, i) => (
          <polyline key={i} className="rc-trail" data-thread={i} points={points} />
        ))}
      </svg>

      {threads.map((t, i) => {
        const cell = state.at[i]!;
        const op = nextOp(puzzle, state, i);
        const ahead = look(puzzle, state, i);
        const mood = op ? "running" : cell === t.port ? "home" : "lost";
        const inner = (
          <>
            {op && (
              <svg className={ahead?.hit ? "rc-next blocked" : "rc-next"} viewBox="0 0 100 100" aria-hidden="true">
                <g transform={`rotate(${ANGLE[op]} 50 50)`}>{ahead?.hit ? <path d="M96 34v32" /> : <path d="m92 38 12 12-12 12" />}</g>
              </svg>
            )}
            <span className="rc-push" ref={el => void (pieces.current[i] = el)}>
              <Daemon thread={i} facing={op} mood={mood} />
            </span>
          </>
        );
        const props = {
          className: `rc-piece ${mood}${hint === i ? " hinted" : ""}`,
          "data-thread": i,
          style: { transform: `translate(${x(cell) * 100}%, ${y(cell) * 100}%)` }
        };
        // The cards next to the board are the accessible controls; tapping a piece is a shortcut for them.
        return onStep ? (
          <button key={i} {...props} tabIndex={-1} aria-hidden="true" onClick={() => onStep(i)} disabled={!op}>
            {inner}
          </button>
        ) : (
          <span key={i} {...props}>
            {inner}
          </span>
        );
      })}
    </div>
  );
}
