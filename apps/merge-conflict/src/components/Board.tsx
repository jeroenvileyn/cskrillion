// The board: draws the tiles and turns drags, swipes, taps and keys into moves.
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { judge, neighbours, tileLabel, type Board as BoardData, type Move, type Tile, type Verdict } from "@shared/merge-conflict/board";
import "./board.css";

interface Props {
  board: BoardData;
  /** The board at the start, to tell a gap that was always there from a square that was merged away. */
  start: BoardData;
  /** The move that led to this board; its tile flies to its new place. */
  last?: Move;
  hint?: Move | null;
  stuck?: boolean;
  solved?: boolean;
  /** Without onMove the board is only a picture. */
  onMove?: (move: Move) => void;
  onReject?: (reason: Extract<Verdict, { ok: false }>["reason"], move: Move) => void;
}

interface Drag {
  from: number;
  dx: number;
  dy: number;
  /** The square it would land on if dropped now. */
  over: number | null;
}

/** Pixels before a press counts as a drag rather than a tap. */
const DRAG_START = 6;
/** Share of a square you have to pull a tile before it counts as aimed at the neighbour. */
const SWIPE = 0.35;
const ARROWS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

/** Same number, same colour: the hue goes round once every six doublings. */
const hue = (value: number) => Math.round((285 + Math.log2(value) * 57) % 360);

function tileStyle(tile: Tile, cell: number, cols: number): CSSProperties {
  return {
    gridColumn: (cell % cols) + 1,
    gridRow: Math.floor(cell / cols) + 1,
    ...(tile.kind === "number" && { "--hue": hue(tile.value) })
  } as CSSProperties;
}

export function Board({ board, start, last, hint, stuck, solved, onMove, onReject }: Props) {
  const { cols, rows, cells } = board;
  const root = useRef<HTMLDivElement>(null);
  const press = useRef<{ from: number; x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const focusNext = useRef<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [shaken, setShaken] = useState<{ cell: number; n: number } | null>(null);
  /** A tile that was dragged is already in place, so it doesn't need to fly there. */
  const [skipFlight, setSkipFlight] = useState(false);

  const active = drag?.from ?? selected;
  const canMerge = (from: number, to: number) => judge(board, { from, to }).ok;

  useEffect(() => {
    setSelected(null);
    if (focusNext.current !== null) tileAt(focusNext.current)?.focus();
    focusNext.current = null;
  }, [board]);

  const tileAt = (cell: number) => root.current?.querySelector<HTMLButtonElement>(`[data-cell="${cell}"]`);

  const attempt = (move: Move, byDrag: boolean) => {
    const verdict = judge(board, move);
    if (verdict.ok) {
      setSkipFlight(byDrag);
      onMove?.(move);
      return;
    }
    if (verdict.reason === "same") return;
    setShaken(s => ({ cell: move.from, n: (s?.n ?? 0) + 1 }));
    onReject?.(verdict.reason, move);
  };

  /** The square under a tile pulled this far. A short pull already aims at the neighbour in that direction. */
  const aim = (from: number, dx: number, dy: number): number | null => {
    const box = root.current!.getBoundingClientRect();
    const size = box.width / cols;
    const flat = Math.abs(dx) > Math.abs(dy);
    let x = Math.round(dx / size);
    let y = Math.round(dy / size);
    if (!x && !y && Math.max(Math.abs(dx), Math.abs(dy)) > size * SWIPE) [x, y] = flat ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
    return step(from, x, y);
  };

  const step = (from: number, dx: number, dy: number): number | null => {
    const x = (from % cols) + dx;
    const y = Math.floor(from / cols) + dy;
    return x < 0 || y < 0 || x >= cols || y >= rows ? null : y * cols + x;
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>, from: number) => {
    if (e.button !== 0 || press.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    press.current = { from, x: e.clientX, y: e.clientY };
    dragged.current = false;
  };

  const onPointerMove = (e: PointerEvent) => {
    const p = press.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!dragged.current && Math.hypot(dx, dy) < DRAG_START) return;
    dragged.current = true;
    setSelected(null);
    setDrag({ from: p.from, dx, dy, over: aim(p.from, dx, dy) });
  };

  const onPointerUp = (e: PointerEvent) => {
    const p = press.current;
    press.current = null;
    setDrag(null);
    if (!p || !dragged.current) return;
    const to = aim(p.from, e.clientX - p.x, e.clientY - p.y);
    if (to !== null && cells[to]) attempt({ from: p.from, to }, true);
  };

  const cancel = () => {
    press.current = null;
    setDrag(null);
  };

  /** Taps, and Enter or Space on the keyboard: pick a tile up, then choose where it goes. */
  const onClick = (cell: number) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if (selected === null) return setSelected(cell);
    if (selected === cell) return setSelected(null);
    // Tapping a tile further away means "I'd rather start there", not a mistake.
    if (!neighbours(board, selected).includes(cell)) return setSelected(cell);
    if (canMerge(selected, cell)) focusNext.current = cell;
    attempt({ from: selected, to: cell }, false);
  };

  const onKeyDown = (e: KeyboardEvent, cell: number) => {
    if (e.key === "Escape") return setSelected(null);
    const dir = ARROWS[e.key];
    if (!dir) return;
    e.preventDefault();
    if (selected === cell) {
      const to = step(cell, ...dir);
      if (to === null || !cells[to]) return;
      if (canMerge(cell, to)) focusNext.current = to;
      return attempt({ from: cell, to }, false);
    }
    // Move the focus, skipping over gaps.
    for (let next = step(cell, ...dir); next !== null; next = step(next, ...dir)) {
      if (cells[next]) return tileAt(next)?.focus();
    }
  };

  const merged = last ? cells[last.to] : null;

  return (
    <div
      ref={root}
      className={`board${onMove ? " live" : ""}${stuck ? " stuck" : ""}${solved ? " solved" : ""}${active !== null ? " active" : ""}`}
      style={{ "--cols": cols, "--rows": rows } as CSSProperties}
      role={onMove ? "group" : undefined}
      aria-label={onMove ? "Board" : undefined}
    >
      {cells.map((tile, i) => (
        <span
          key={`slot-${i}`}
          className={start.cells[i] ? (tile ? "slot" : "slot freed") : "slot none"}
          style={{ gridColumn: (i % cols) + 1, gridRow: Math.floor(i / cols) + 1 }}
          aria-hidden="true"
        />
      ))}

      {last && merged && !skipFlight && (
        <span
          key={`flight-${last.from}-${last.to}-${tileLabel(merged)}`}
          className="flight"
          style={
            {
              ...tileStyle(merged, last.to, cols),
              "--dx": (last.from % cols) - (last.to % cols),
              "--dy": Math.floor(last.from / cols) - Math.floor(last.to / cols)
            } as CSSProperties
          }
          aria-hidden="true"
        />
      )}

      {cells.map((tile, i) => {
        if (!tile) return null;
        const isDragged = drag?.from === i;
        const target = active !== null && active !== i && canMerge(active, i);
        const verdict = target && drag?.over === i ? judge(board, { from: drag.from, to: i }) : null;
        const classes = [
          "tile",
          tile.kind,
          isDragged && "dragged",
          selected === i && "selected",
          target && "target",
          verdict && "over",
          hint?.from === i && "hint-from",
          hint?.to === i && "hint-to",
          last?.to === i && "fresh",
          shaken?.cell === i && (shaken.n % 2 ? "shake-a" : "shake-b")
        ];
        const style = {
          ...tileStyle(tile, i, cols),
          ...(isDragged && { transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.06)` }),
          ...(hint?.from === i && { "--dx": (hint.to % cols) - (i % cols), "--dy": Math.floor(hint.to / cols) - Math.floor(i / cols) })
        } as CSSProperties;
        const label = tileLabel(tile);
        const face = <span className={`face len-${Math.min(label.length, 4)}`}>{verdict?.ok ? tileLabel(verdict.result) : label}</span>;

        return onMove ? (
          <button
            key={`${i}-${label}`}
            type="button"
            data-cell={i}
            className={classes.filter(Boolean).join(" ")}
            style={style}
            aria-label={`${label}, row ${Math.floor(i / cols) + 1}, column ${(i % cols) + 1}`}
            aria-pressed={selected === i}
            onPointerDown={e => onPointerDown(e, i)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={cancel}
            onClick={() => onClick(i)}
            onKeyDown={e => onKeyDown(e, i)}
          >
            {face}
          </button>
        ) : (
          <span key={`${i}-${label}`} className={classes.filter(Boolean).join(" ")} style={style}>
            {face}
          </span>
        );
      })}
    </div>
  );
}
