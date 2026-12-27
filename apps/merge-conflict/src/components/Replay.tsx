import { useEffect, useMemo, useState } from "react";
import { isSolved, isStuck, playMoves, type Board as BoardData, type Move } from "@shared/merge-conflict/board";
import { prefersStill } from "../session";
import { Board } from "./Board";

interface Props {
  start: BoardData;
  moves: readonly Move[];
  /** Milliseconds per merge. */
  pace?: number;
}

const HOLD_MS = 2200;

/** Plays a list of moves on a loop. Decorative: hidden from screen readers. */
export function Replay({ start, moves, pace = 1000 }: Props) {
  const boards = useMemo(() => playMoves(start, moves), [start, moves]);
  const end = boards.length - 1;
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (prefersStill()) return;
    const id = setTimeout(() => setStep(s => (s >= end ? 0 : s + 1)), step >= end ? HOLD_MS : pace);
    return () => clearTimeout(id);
  }, [step, end, pace]);

  const board = boards[step]!;
  return (
    <div aria-hidden="true">
      <Board
        board={board}
        start={start}
        last={step > 0 ? moves[step - 1] : undefined}
        hint={step < end ? moves[step] : null}
        stuck={isStuck(board)}
        solved={isSolved(board)}
      />
    </div>
  );
}
