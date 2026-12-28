// The board with its clues: draws the squares and turns pointer strokes and keys into marks.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { allLines, clueOf, CROSSED, FILLED, lineDone, type Cell, type Line } from "@shared/bitmap/logic";
import { paint, strokeSquares, type Puzzle } from "@shared/bitmap/play";
import type { Picture } from "@shared/bitmap/types";
import { createPainter } from "../boardPainter";
import "./board.css";

export type Tool = typeof FILLED | typeof CROSSED;

interface Props {
  puzzle: Puzzle;
  cells: readonly Cell[];
  /** Given once it's solved: the squares take on its colours. */
  picture?: Picture;
  /** Let the colours sweep across instead of being there at once. */
  sweep?: boolean;
  /** Squares and the line that a hint just touched. */
  marked?: readonly number[];
  line?: Line | null;
  tool?: Tool;
  /** Without onChange the board is only a picture. */
  onChange?: (cells: Cell[]) => void;
}

const STATE = ["empty", "filled", "crossed"] as const;
const NONE: readonly number[] = [];
const ARROWS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

export function Board({ puzzle, cells, picture, sweep = false, marked = NONE, line, tool = FILLED, onChange }: Props) {
  const { size, clues } = puzzle;
  const grid = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const painter = useRef<ReturnType<typeof createPainter> | null>(null);
  const pressed = useRef<number | null>(null);
  const [stroke, setStroke] = useState<{ squares: number[]; tool: Tool } | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const [byKeys, setByKeys] = useState(false);

  const shown = useMemo(() => (stroke ? paint(cells, stroke.squares, stroke.tool) : cells), [cells, stroke]);
  const lines = useMemo(() => allLines(size), [size]);
  const done = useMemo(() => lines.map(l => lineDone(shown, clues, l, size)), [lines, shown, clues, size]);
  const longest = (list: number[][]) => Math.max(1, ...list.map(c => c.length));

  // A stroke that was going on when the board got solved or the page lost the pointer is over.
  useEffect(() => {
    if (!onChange) {
      setStroke(null);
      setCursor(null);
    }
  }, [onChange]);

  const squareAt = (e: PointerEvent, clamp: boolean): number | null => {
    const box = grid.current!.getBoundingClientRect();
    let x = Math.floor(((e.clientX - box.left) / box.width) * size);
    let y = Math.floor(((e.clientY - box.top) / box.height) * size);
    if (clamp) [x, y] = [Math.min(size - 1, Math.max(0, x)), Math.min(size - 1, Math.max(0, y))];
    return x < 0 || y < 0 || x >= size || y >= size ? null : y * size + x;
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (pressed.current !== null || (e.button !== 0 && e.button !== 2)) return;
    const at = squareAt(e, true)!;
    e.currentTarget.setPointerCapture(e.pointerId);
    pressed.current = at;
    setByKeys(false);
    setCursor(at);
    setStroke({ squares: [at], tool: e.button === 2 ? CROSSED : tool });
  };

  const onPointerMove = (e: PointerEvent) => {
    const from = pressed.current;
    if (from === null) {
      setByKeys(false);
      setCursor(e.pointerType === "mouse" ? squareAt(e, false) : null);
      return;
    }
    const squares = strokeSquares(from, squareAt(e, true)!, size);
    setCursor(squares.at(-1)!);
    // The pointer moves far more often than it reaches another square.
    setStroke(s => (s && s.squares.length === squares.length && s.squares.at(-1) === squares.at(-1) ? s : s && { ...s, squares }));
  };

  const onPointerUp = (e: PointerEvent) => {
    if (pressed.current === null) return;
    pressed.current = null;
    setStroke(null);
    if (stroke) onChange?.(paint(cells, stroke.squares, stroke.tool));
    if (e.pointerType !== "mouse") setCursor(null);
  };

  const cancel = () => {
    pressed.current = null;
    setStroke(null);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const at = cursor ?? 0;
    const dir = ARROWS[e.key];
    if (dir) {
      e.preventDefault();
      setByKeys(true);
      const x = Math.min(size - 1, Math.max(0, (at % size) + dir[0]));
      const y = Math.min(size - 1, Math.max(0, Math.floor(at / size) + dir[1]));
      setCursor(cursor === null ? 0 : y * size + x);
    } else if (e.key === " " || e.key === "Enter" || e.key.toLowerCase() === "x") {
      e.preventDefault();
      setByKeys(true);
      setCursor(at);
      onChange?.(paint(cells, [at], e.key.toLowerCase() === "x" ? CROSSED : tool));
    }
  };

  const row = cursor === null ? -1 : Math.floor(cursor / size);
  const col = cursor === null ? -1 : cursor % size;

  useLayoutEffect(() => {
    const p = createPainter(canvas.current!);
    painter.current = p;
    return () => p.destroy();
  }, []);

  useLayoutEffect(() => {
    painter.current?.update({ size, cells: shown, marked, row, col, cursor: byKeys, done, picture, sweep });
  }, [size, shown, marked, row, col, byKeys, done, picture, sweep]);

  const clue = (l: Line, i: number) => {
    const numbers = clueOf(clues, l);
    const classes = [
      "clue",
      l.kind,
      done[i] && "done",
      (l.kind === "row" ? row : col) === l.index && "at",
      line?.kind === l.kind && line.index === l.index && "hinted"
    ];
    return (
      <span key={`${l.kind}${l.index}`} className={classes.filter(Boolean).join(" ")}>
        {(numbers.length ? numbers : [0]).map((n, i) => (
          <b key={i}>{n}</b>
        ))}
      </span>
    );
  };

  const say = (i: number) =>
    `Row ${Math.floor(i / size) + 1}: ${clueOf(clues, { kind: "row", index: Math.floor(i / size) }).join(" ") || 0}. Column ${(i % size) + 1}: ${
      clueOf(clues, { kind: "col", index: i % size }).join(" ") || 0
    }. ${STATE[cells[i]!]}`;

  return (
    <div
      className={`bitmap${onChange ? " live" : ""}${picture ? " solved" : ""}`}
      style={{ "--n": size, "--row-clues": longest(clues.rows), "--col-clues": longest(clues.cols) } as CSSProperties}
    >
      <div className="clues cols" aria-hidden="true">
        {lines.slice(size).map((l, i) => clue(l, size + i))}
      </div>
      <div className="clues rows" aria-hidden="true">
        {lines.slice(0, size).map(clue)}
      </div>
      <div
        ref={grid}
        className="squares-grid"
        {...(picture && { role: "img", "aria-label": picture.title })}
        {...(onChange && {
          tabIndex: 0,
          role: "application",
          "aria-label": "Board. Arrow keys move, space fills, X crosses out.",
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerCancel: cancel,
          onPointerLeave: () => pressed.current === null && setCursor(null),
          onContextMenu: e => e.preventDefault(),
          onKeyDown
        })}
      >
        <canvas ref={canvas} aria-hidden="true" />
        {stroke && stroke.squares.length > 1 && (
          <span
            className="stroke-count"
            style={{ left: `${((col + 0.5) / size) * 100}%`, top: `${(row / size) * 100}%` }}
            aria-hidden="true"
          >
            {stroke.squares.length}
          </span>
        )}
      </div>
      {onChange && (
        <span className="sr-only" role="status">
          {byKeys && cursor !== null ? say(cursor) : ""}
        </span>
      )}
    </div>
  );
}
