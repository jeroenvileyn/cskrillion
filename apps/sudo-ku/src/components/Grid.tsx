import { memo, useMemo, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { asText, bitsOf, full, letterOf, type Marks, type Size } from "@shared/sudo-ku/grid";
import "./grid.css";

interface CellProps {
  size: Size;
  index: number;
  known: number;
  on: number;
  clue: number;
  /** Classes for how it's lit right now. */
  look?: string;
}

/** A finished cell shows its digit over its switches; an unfinished one only what's known so far. */
export const Cell = memo(function Cell({ size, index, known, on, clue, look = "" }: CellProps) {
  const done = known === full(size);
  const row = Math.floor(index / size.n);
  const col = index % size.n;
  const edges = `${col % size.boxW === 0 && col ? " left" : ""}${row % size.boxH === 0 && row ? " top" : ""}`;
  const state = done ? " done" : known ? " part" : "";
  return (
    <div
      id={`cell-${index}`}
      role="gridcell"
      data-cell={index}
      className={`sk-cell${edges}${state}${clue === full(size) ? " given" : ""}${look}`}
      style={{ "--wave": row + col } as CSSProperties}
      aria-label={`Row ${row + 1}, column ${col + 1}: ${known ? `${done ? `${on}, ` : ""}${asText(size, known, on)}` : "empty"}${clue ? ", clue" : ""}`}
      aria-selected={look.includes(" picked")}
    >
      {done && <b>{on}</b>}
      <span className="sk-bits" aria-hidden="true">
        {bitsOf(size).map(b => (
          <i key={b} data-bit={letterOf(b)} className={`${!(known & b) ? "open" : on & b ? "on" : "off"}${clue & b && !done ? " fixed" : ""}`}>
            {!(known & b) ? "·" : on & b ? letterOf(b) : "-"}
          </i>
        ))}
      </span>
    </div>
  );
});

interface GridProps {
  size: Size;
  marks: Marks;
  clue: readonly number[];
  /** Selected cells; the last one is the one the cursor is on. */
  picked?: readonly number[];
  hinted?: readonly number[];
  bad?: ReadonlySet<number>;
  onPick?: (cells: number[]) => void;
  onKey?: (e: KeyboardEvent) => void;
}

const NONE: readonly number[] = [];

export function Grid({ size, marks, clue, picked = NONE, hinted = NONE, bad, onPick, onKey }: GridProps) {
  const { n, boxW, boxH } = size;
  const dragging = useRef(false);
  const cursor = picked.at(-1);

  const looks = useMemo(() => {
    const at = (i: number) => [Math.floor(i / n), i % n] as const;
    const digit = cursor !== undefined && marks.known[cursor] === full(size) ? marks.on[cursor]! : null;
    return marks.known.map((known, i) => {
      let look = "";
      if (cursor !== undefined) {
        const [r, c] = at(i);
        const [cr, cc] = at(cursor);
        if (r === cr || c === cc || (Math.floor(r / boxH) === Math.floor(cr / boxH) && Math.floor(c / boxW) === Math.floor(cc / boxW))) look += " near";
        if (digit !== null && known === full(size) && marks.on[i] === digit) look += " same";
      }
      if (picked.includes(i)) look += " picked";
      if (hinted.includes(i)) look += " hinted";
      if (bad?.has(i)) look += " bad";
      return look;
    });
  }, [size, marks, cursor, picked, hinted, bad, n, boxW, boxH]);

  const cellAt = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-cell]");
    return el && e.currentTarget.contains(el) ? Number(el.dataset.cell) : null;
  };
  const down = (e: PointerEvent) => {
    const cell = cellAt(e);
    if (cell === null || e.button !== 0) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (e.shiftKey || e.ctrlKey || e.metaKey) onPick!(picked.includes(cell) ? picked.filter(c => c !== cell) : [...picked, cell]);
    else onPick!([cell]);
  };
  const over = (e: PointerEvent) => {
    if (!dragging.current) return;
    const cell = cellAt(e);
    if (cell !== null && !picked.includes(cell)) onPick!([...picked, cell]);
  };
  const up = () => (dragging.current = false);

  const events = onPick && { tabIndex: 0, onPointerDown: down, onPointerMove: over, onPointerUp: up, onPointerCancel: up, onKeyDown: onKey };
  return (
    <div
      className={onPick ? "sk-grid live" : "sk-grid"}
      style={{ "--n": n } as CSSProperties}
      role="grid"
      aria-label="Puzzle"
      aria-multiselectable={onPick ? true : undefined}
      aria-activedescendant={onPick && cursor !== undefined ? `cell-${cursor}` : undefined}
      {...events}
    >
      {marks.known.map((known, i) => (
        <Cell key={i} size={size} index={i} known={known} on={marks.on[i]!} clue={clue[i]!} look={looks[i]} />
      ))}
    </div>
  );
}
