import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Confetti, CountUp } from "@core/components/Effects";
import { createField, type Field } from "@core/particles";
import { recordDaily } from "@core/profile";
import { clock, firstTime, prefersStill } from "@core/session";
import { modeLabel } from "@shared/games";
import { HELP_COST, helpScore, helpSquares, MAX_SCORE } from "@shared/help";
import { MODE_KEYS, puzzleNumber, type Mode } from "@shared/bitmap/daily";
import { clueOf, CROSSED, FILLED, type Cell, type Line } from "@shared/bitmap/logic";
import { blank, hint, type Hint } from "@shared/bitmap/play";
import { mainColour } from "@shared/bitmap/render";
import { PALETTE } from "@shared/bitmap/types";
import { addToGallery, gallery, isDone, loadDaily, shareText, statusOf, type GameState } from "../session";
import { Board, type Tool } from "./Board";
import { Rules } from "./Rules";
import "./round.css";

interface Props {
  game: GameState;
  onUpdate: (change: (g: GameState) => GameState) => void;
  onStart: (mode: Mode, daily: boolean) => void;
  onHome: () => void;
}

const TICK_MS = 1000;
/** The colours take this long to cross the board; the title follows. */
const REVEAL_MS = 1300;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const lineName = (l: Line) => `${l.kind === "row" ? "Row" : "Column"} ${l.index + 1}`;

function explain(h: Hint, puzzle: GameState["puzzle"]): string {
  if (h.kind === "fix") return `${plural(h.squares.length, "square")} didn't belong there, so I cleared ${h.squares.length === 1 ? "it" : "them"}.`;
  const { line, options, found } = h.step;
  const clue = clueOf(puzzle.clues, line).join(" ") || "0";
  if (options === 1 && found.every(f => f.value === CROSSED)) return `${lineName(line)} already has all its squares, so the rest stay empty.`;
  if (options === 1) return `${lineName(line)}: ${clue} fits in only one way.`;
  return `${lineName(line)}: ${clue} can go ${options} ways, but the marked squares are the same in every one.`;
}

export function Round({ game, onUpdate, onStart, onHome }: Props) {
  const { puzzle, cells, picture, mode, daily, day, help, elapsed } = game;
  const solved = isDone(game);
  const points = helpScore(help);

  const [tool, setTool] = useState<Tool>(FILLED);
  const [history, setHistory] = useState<Cell[][]>([]);
  const [shownHint, setShownHint] = useState<Hint | null>(null);
  const [message, setMessage] = useState("");
  const [rulesOpen, setRulesOpen] = useState(false);
  /** Opened when it was already finished: nothing to celebrate, just show it. */
  const [wasDone] = useState(solved);
  const [revealed, setRevealed] = useState(solved);
  const [copyStatus, setCopyStatus] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const field = useRef<Field | null>(null);

  useEffect(() => {
    if (prefersStill()) return;
    const f = createField(canvasRef.current!, 0);
    field.current = f;
    return () => {
      f.destroy();
      field.current = null;
    };
  }, []);

  const openRules = useCallback(() => {
    setRulesOpen(true);
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    if (firstTime("bitmap:rules-seen")) openRules();
  }, [openRules]);

  // The clock stops while the rules are open, the tab is hidden or the picture is finished.
  useEffect(() => {
    if (solved || rulesOpen) return;
    const id = setInterval(() => {
      if (!document.hidden) onUpdate(g => ({ ...g, elapsed: g.elapsed + TICK_MS }));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [solved, rulesOpen, onUpdate]);

  useEffect(() => {
    if (!solved) return;
    addToGallery(picture.id);
    if (daily) recordDaily({ game: "bitmap", day, mode, points, squares: helpSquares(help), highlights: help === 0 ? 1 : 0 });
  }, [solved, picture.id, daily, day, mode, points, help]);

  useEffect(() => {
    if (!solved || wasDone) return;
    const id = setTimeout(
      () => {
        setRevealed(true);
        const box = boardRef.current!.getBoundingClientRect();
        for (const c of new Set(picture.rows.join("").replaceAll(".", ""))) {
          field.current?.burst(box.left + box.width / 2, box.top + box.height / 2, PALETTE[c]!, 24);
        }
      },
      prefersStill() ? 0 : REVEAL_MS
    );
    return () => clearTimeout(id);
  }, [solved, wasDone, picture]);

  const change = (next: Cell[]) => {
    if (next.join("") === cells.join("")) return;
    setHistory(h => [...h, cells]);
    setShownHint(null);
    const filled = (list: readonly (Cell | boolean)[], on: Cell | boolean) => list.filter(c => c === on).length;
    const full = filled(next, FILLED) === filled(puzzle.solution, true);
    setMessage(full ? "That's the right number of squares, but not all in the right place yet." : "");
    onUpdate(g => ({ ...g, cells: next }));
  };

  const undo = () => {
    const last = history.at(-1);
    if (!last) return;
    setHistory(h => h.slice(0, -1));
    setShownHint(null);
    setMessage("");
    onUpdate(g => ({ ...g, cells: last }));
  };

  const askHint = () => {
    const h = hint(puzzle, cells);
    if (!h) return;
    setHistory(list => [...list, cells]);
    setShownHint(h);
    setMessage(explain(h, puzzle));
    onUpdate(g => ({ ...g, cells: h.cells, help: g.help + 1 }));
  };

  const keys = useRef({ undo, askHint });
  keys.current = { undo, askHint };
  const keysOn = !solved && !rulesOpen;
  useEffect(() => {
    if (!keysOn) return;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === "z") {
        e.preventDefault();
        keys.current.undo();
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (key === "u") keys.current.undo();
        if (key === "h") keys.current.askHint();
        if (key === "c") setTool(t => (t === FILLED ? CROSSED : FILLED));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keysOn]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText(game));
      setCopyStatus("Copied! It doesn't give the picture away.");
    } catch {
      setCopyStatus("Copying is blocked in this browser.");
    }
  };

  const nextDaily = solved && daily ? MODE_KEYS.find(m => statusOf(loadDaily(m, day)) !== "done") : undefined;
  const collected = revealed ? gallery().size : 0;

  return (
    <section
      className={solved ? "bm-round is-solved" : "bm-round"}
      data-tone={mode}
      style={solved ? ({ "--glow": mainColour(picture) } as CSSProperties) : undefined}
    >
      <canvas ref={canvasRef} className="bm-round-field" aria-hidden="true" />
      <div className="bm-round-glow" aria-hidden="true" />
      {revealed && !wasDone && help === 0 && <Confetti />}

      <header className="bm-hud">
        <span className="bm-hud-mode">
          {modeLabel("bitmap", mode)}
          <small className="hide-narrow">{daily ? `daily #${puzzleNumber(day)}` : "practice"}</small>
        </span>
        <span>
          <b>{clock(elapsed)}</b>
        </span>
        <span>
          <b>{points}</b> pts
        </span>
        <span className="bm-hud-buttons">
          <button className="btn ghost" onClick={openRules}>
            Rules
          </button>
          <button className="btn ghost" onClick={onHome} title={daily && !solved ? "Your progress is saved" : undefined}>
            {solved ? "Menu" : "Quit"}
          </button>
        </span>
      </header>

      <div className="bm-table">
        <div ref={boardRef} className="bm-stage">
          <Board
            puzzle={puzzle}
            cells={cells}
            picture={solved ? picture : undefined}
            sweep={!wasDone}
            marked={shownHint?.squares}
            line={shownHint?.kind === "step" ? shownHint.step.line : null}
            tool={tool}
            onChange={solved ? undefined : change}
          />
        </div>

        {!solved ? (
          <div className="bm-panel">
            <p className="bm-message" role="status">
              {message || "Fill the squares the numbers describe."}
            </p>
            <div className="bm-tools" role="group" aria-label="What a tap does">
              <button className={tool === FILLED ? "on" : undefined} aria-pressed={tool === FILLED} onClick={() => setTool(FILLED)}>
                <i className="tool-fill" aria-hidden="true" /> Fill
              </button>
              <button className={tool === CROSSED ? "on" : undefined} aria-pressed={tool === CROSSED} onClick={() => setTool(CROSSED)}>
                <i className="tool-cross" aria-hidden="true" /> Cross
              </button>
            </div>
            <div className="bm-actions">
              <button className="btn" onClick={undo} disabled={!history.length}>
                Undo
              </button>
              <button className="btn" onClick={() => change(blank(puzzle.size))} disabled={!cells.some(Boolean)}>
                Clear
              </button>
              <button className="btn" onClick={askHint}>
                Hint <small>−{HELP_COST}</small>
              </button>
            </div>
          </div>
        ) : (
          <div className={revealed ? "bm-panel bm-reveal shown" : "bm-panel bm-reveal"} aria-live="polite">
            {revealed && (
              <>
                <h1>{picture.title}</h1>
                <p className="bm-quip">{picture.quip}</p>
                <p className="bm-score">
                  <b>
                    <CountUp value={points} />
                  </b>
                  /{MAX_SCORE} <span>{helpSquares(help)}</span>
                </p>
                <p className="muted">
                  {clock(elapsed)} · {help ? plural(help, "hint") : "no hints"} · {plural(collected, "picture")} in your gallery
                </p>
                <div className="bm-actions">
                  {nextDaily && (
                    <button className="btn primary" onClick={() => onStart(nextDaily, true)}>
                      Next: {modeLabel("bitmap", nextDaily)} →
                    </button>
                  )}
                  <button className={nextDaily ? "btn" : "btn primary"} onClick={copy}>
                    Copy result
                  </button>
                  <button className="btn" onClick={() => onStart(mode, false)}>
                    {daily ? "Practice" : "Another one"}
                  </button>
                </div>
                <p className="muted" role="status">
                  {copyStatus}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      <dialog ref={dialogRef} className="bm-dialog" aria-labelledby="bm-rules-title" onClose={() => setRulesOpen(false)}>
        <h2 id="bm-rules-title">How to play</h2>
        {rulesOpen && <Rules />}
        <button className="btn primary" onClick={() => dialogRef.current?.close()}>
          Got it
        </button>
      </dialog>
    </section>
  );
}
