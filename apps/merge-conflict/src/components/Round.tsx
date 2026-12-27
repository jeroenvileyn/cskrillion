import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Bug } from "@core/components/Bug";
import { createField, toneColor, type Field } from "@core/particles";
import { modeLabel } from "@shared/games";
import { combine, isSolved, isStuck, tileCount, tileLabel, type Move, type Verdict } from "@shared/merge-conflict/board";
import { boardsOf, HELP_COST, move, restart, rollback, score, undo, type Play } from "@shared/merge-conflict/play";
import { clock, firstVisit, MODE_TONE, prefersStill, type GameState } from "../session";
import { Board } from "./Board";
import { Rules } from "./Rules";
import "./round.css";

interface Props {
  game: GameState;
  onPlay: (play: Play) => void;
  /** Called every second of actual playing time. */
  onTime: (ms: number) => void;
  onDone: () => void;
  onQuit: () => void;
}

const TICK_MS = 1000;
/** How long the finished board stays in view before the results. */
const VICTORY_MS = 1700;

const REJECTED: Record<Extract<Verdict, { ok: false }>["reason"], string> = {
  same: "",
  empty: "",
  apart: "Only tiles right next to each other merge. Diagonal doesn't count.",
  patches: "Two patches can't merge. Use each on a number.",
  different: "Those numbers don't match."
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function Round({ game, onPlay, onTime, onDone, onQuit }: Props) {
  const { play } = game;
  const boards = useMemo(() => boardsOf(play), [play]);
  const board = boards[boards.length - 1]!;
  const solved = isSolved(board);
  const stuck = isStuck(board);
  const tilesLeft = tileCount(board);

  const [hint, setHint] = useState<Move | null>(null);
  const [message, setMessage] = useState("");
  const [rulesOpen, setRulesOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const logRef = useRef<HTMLOListElement>(null);
  const field = useRef<Field | null>(null);
  const tone = MODE_TONE[game.mode];

  useEffect(() => {
    if (prefersStill()) return;
    const f = createField(canvasRef.current!);
    f.setColor(toneColor(tone));
    field.current = f;
    return () => {
      f.destroy();
      field.current = null;
    };
  }, [tone]);

  const openRules = useCallback(() => {
    setRulesOpen(true);
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    if (firstVisit()) openRules();
  }, [openRules]);

  // The clock stops while the rules are open, the tab is hidden or the board is finished.
  useEffect(() => {
    if (solved || rulesOpen) return;
    const id = setInterval(() => {
      if (!document.hidden) onTime(TICK_MS);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [solved, rulesOpen, onTime]);

  useEffect(() => {
    if (!solved) return;
    const box = stageRef.current!.getBoundingClientRect();
    field.current?.burst(box.left + box.width / 2, box.top + box.height / 2, toneColor(tone), 90);
    const id = setTimeout(onDone, VICTORY_MS);
    return () => clearTimeout(id);
  }, [solved, tone, onDone]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [play.moves.length]);

  const change = (next: Play, text = "") => {
    setHint(null);
    setMessage(text);
    onPlay(next);
  };

  const onMove = (m: Move) => {
    const made = combine(board.cells[m.from]!, board.cells[m.to]!)!;
    change(move(play, m), `${tileLabel(board.cells[m.from]!)} and ${tileLabel(board.cells[m.to]!)} make ${made.value}.`);
  };

  const goBack = () => {
    const back = rollback(play);
    if (back) change(back.play, `Back to your last good commit: ${plural(back.undone, "merge")} undone. It can be solved from here.`);
  };

  const showHint = () => {
    // Asking again before moving shows the same hint, so it's free.
    if (hint) return setMessage("Same hint, no charge: drop the nudging tile on the other outlined one.");
    const back = rollback(play);
    if (!back) return;
    change(
      back.play,
      back.undone
        ? `That was a dead end, so ${plural(back.undone, "merge")} got undone. Try this one next.`
        : "Still on track. Try this one next."
    );
    setHint(back.next);
  };

  const onUndo = () => change(undo(play));
  const onRestart = () => change(restart(play));

  const keys = useRef({ onUndo, showHint });
  keys.current = { onUndo, showHint };
  const keysOn = !solved && !rulesOpen;
  useEffect(() => {
    if (!keysOn) return;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === "z") {
        e.preventDefault();
        keys.current.onUndo();
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (key === "u") keys.current.onUndo();
        if (key === "h") keys.current.showHint();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keysOn]);

  const none = play.moves.length === 0;

  return (
    <section className={`mc-round${stuck ? " is-stuck" : ""}${solved ? " is-solved" : ""}`} data-tone={stuck ? "zero" : tone}>
      <canvas ref={canvasRef} className="mc-round-field" aria-hidden="true" />
      <div className="mc-round-glow" aria-hidden="true" />

      <header className="mc-hud">
        <span className="mc-hud-mode">
          {modeLabel("merge-conflict", game.mode)}
          <small>{game.daily ? "daily" : "practice"}</small>
        </span>
        <span>
          <b>{clock(game.elapsed)}</b>
        </span>
        <span title={`Every hint or rollback costs ${HELP_COST}`}>
          <b>{score(play)}</b> pts
        </span>
        <span className="mc-hud-buttons">
          <button className="btn ghost" onClick={openRules}>
            Rules
          </button>
          <button className="btn ghost" onClick={onQuit} title={game.daily ? "Your progress is saved" : undefined}>
            Quit
          </button>
        </span>
      </header>

      <div className="mc-table">
        <div className="mc-play" style={{ "--cols": board.cols } as CSSProperties}>
          <div className="mc-status">
            <h1>{solved ? "Merged!" : stuck ? "Conflict!" : `${tilesLeft - 1} to go`}</h1>
            <p role="status">
              {solved
                ? `Everything became ${tileLabel(board.cells.find(Boolean)!)}.`
                : stuck
                  ? `No merges left, but there are still ${tilesLeft} tiles.`
                  : message || "Merge everything into one number."}
            </p>
          </div>

          <div ref={stageRef} className="mc-stage">
            <div className="mc-bug" aria-hidden="true">
              <div className="swing">
                <div className="thread" />
                <Bug />
              </div>
            </div>
            <Board
              board={board}
              start={play.start}
              last={play.moves.at(-1)}
              hint={hint}
              stuck={stuck}
              solved={solved}
              onMove={solved ? undefined : onMove}
              onReject={reason => setMessage(REJECTED[reason])}
            />
          </div>

          <div className="mc-actions">
            {!solved && (
              <>
                {stuck && (
                  <button className="btn primary" onClick={goBack}>
                    Last good commit <small>−{HELP_COST}</small>
                  </button>
                )}
                <button className="btn" onClick={onUndo} disabled={none}>
                  Undo
                </button>
                <button className="btn" onClick={onRestart} disabled={none}>
                  Restart
                </button>
                {!stuck && (
                  <button className="btn" onClick={showHint}>
                    Hint <small>−{HELP_COST}</small>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <aside className="mc-log" aria-label="Your merges">
          <h2>git log</h2>
          <ol ref={logRef}>
            {none && <li className="empty">No merges yet.</li>}
            {play.moves.map((m, i) => {
              const before = boards[i]!.cells;
              return (
                <li key={i}>
                  <i aria-hidden="true" />
                  <span>
                    {tileLabel(before[m.from]!)} <span aria-label="onto">→</span> {tileLabel(before[m.to]!)}
                  </span>
                  <b>{tileLabel(boards[i + 1]!.cells[m.to]!)}</b>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>

      <dialog ref={dialogRef} className="mc-dialog" aria-labelledby="rules-title" onClose={() => setRulesOpen(false)}>
        <h2 id="rules-title">How to play</h2>
        {rulesOpen && <Rules />}
        <button className="btn primary" onClick={() => dialogRef.current?.close()}>
          Got it
        </button>
      </dialog>
    </section>
  );
}
