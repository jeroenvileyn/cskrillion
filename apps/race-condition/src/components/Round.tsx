import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createField, toneColor, type Field } from "@core/particles";
import { modeLabel } from "@shared/games";
import { HELP_COST, rewind, rollback, score, statesOf, take, type Play } from "@shared/race-condition/play";
import { isFinished, isSolved, look, neighbour, nextOp, switches, THREAD_NAMES, type Op } from "@shared/race-condition/rules";
import { clock, firstVisit, MODE_TONE, prefersStill, type GameState } from "../session";
import { Board } from "./Board";
import { Daemon } from "./Daemon";
import { Rules } from "./Rules";
import { Trace } from "./Trace";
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
const VICTORY_MS = 1900;
const ARROW: Record<Op, string> = { U: "↑", D: "↓", L: "←", R: "→" };
const WORD: Record<Op, string> = { U: "up", D: "down", L: "left", R: "right" };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);

export function Round({ game, onPlay, onTime, onDone, onQuit }: Props) {
  const { play } = game;
  const { puzzle, order } = play;
  const states = useMemo(() => statesOf(play), [play]);
  const state = states[states.length - 1]!;
  const solved = isSolved(puzzle, state);
  const lost = isFinished(puzzle, state) && !solved;

  const [hint, setHint] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [rulesOpen, setRulesOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const field = useRef<Field | null>(null);
  const tone = MODE_TONE[game.mode];

  // No drifting symbols behind the board: the canvas only wakes up for sparks.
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
    if (firstVisit()) openRules();
  }, [openRules]);

  // The clock stops while the rules are open, the tab is hidden or the puzzle is solved.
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

  const change = (next: Play, text = "") => {
    setHint(null);
    setMessage(text);
    onPlay(next);
  };

  const stepThread = (thread: number) => {
    const ahead = look(puzzle, state, thread);
    if (!ahead || solved) return;
    const op = nextOp(puzzle, state, thread)!;
    const name = THREAD_NAMES[thread]!;
    let text = `${name} went ${WORD[op]}.`;
    if (ahead.hit) {
      const target = neighbour(puzzle, state.at[thread]!, op);
      const other = target === null ? -1 : state.at.indexOf(target);
      const what = { edge: "the edge", wall: "a wall", gate: "the closed gate", thread: THREAD_NAMES[other] }[ahead.hit];
      text = `${name} bumped into ${what}. That step is used up.`;
      const box = stageRef.current!.getBoundingClientRect();
      const size = box.width / puzzle.cols;
      const cell = state.at[thread]!;
      const dx = op === "L" ? 0 : op === "R" ? 1 : 0.5;
      const dy = op === "U" ? 0 : op === "D" ? 1 : 0.5;
      field.current?.burst(box.left + ((cell % puzzle.cols) + dx) * size, box.top + (Math.floor(cell / puzzle.cols) + dy) * size, "#ffffff", 8);
    }
    change(take(play, thread), text);
  };

  const showHint = () => {
    // Asking again before moving shows the same hint, so it's free.
    if (hint !== null) return setMessage(`Same hint, no charge: it's ${THREAD_NAMES[hint]}'s turn.`);
    const back = rollback(play);
    if (!back) return;
    const name = THREAD_NAMES[back.next];
    change(
      back.play,
      back.undone ? `Rewound ${plural(back.undone, "turn")}: from there it couldn't work any more. Now give ${name} the turn.` : `Still on track. Give ${name} the turn.`
    );
    setHint(back.next);
  };

  const onUndo = () => change(rewind(play, order.length - 1));
  const onRestart = () => change(rewind(play, 0));

  const keys = useRef({ onUndo, showHint, stepThread });
  keys.current = { onUndo, showHint, stepThread };
  const keysOn = !solved && !rulesOpen;
  useEffect(() => {
    if (!keysOn) return;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === "z") {
        e.preventDefault();
        keys.current.onUndo();
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (key === "u" || key === "backspace") keys.current.onUndo();
        else if (key === "h") keys.current.showHint();
        else if (/^[1-3]$/.test(key)) keys.current.stepThread(Number(key) - 1);
        else if (/^[a-c]$/.test(key)) keys.current.stepThread("abc".indexOf(key));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keysOn]);

  const none = order.length === 0;
  const away = puzzle.threads.flatMap((t, i) => (state.at[i] === t.port ? [] : [THREAD_NAMES[i]!]));
  const left = puzzle.threads.reduce((n, t, i) => n + t.program.length - state.used[i]!, 0);

  return (
    <section className={`rc-round${lost ? " is-lost" : ""}${solved ? " is-solved" : ""}`} data-tone={lost ? "zero" : tone}>
      <div className="rc-round-glow" aria-hidden="true" />

      <header className="rc-hud">
        <span className="rc-hud-mode">
          {modeLabel("race-condition", game.mode)}
          <small>{game.rematch ? "rematch" : game.daily ? "daily" : "practice"}</small>
        </span>
        <span>
          <b>{clock(game.elapsed)}</b>
        </span>
        {game.rematch ? (
          <span>
            <b>{switches(order)}</b> switches
          </span>
        ) : (
          <span title={`Every hint costs ${HELP_COST}`}>
            <b>{score(play)}</b> pts
          </span>
        )}
        <span className="rc-hud-buttons">
          <button className="btn ghost" onClick={openRules}>
            Rules
          </button>
          <button className="btn ghost" onClick={onQuit} title={game.daily ? "Your progress is saved" : undefined}>
            Quit
          </button>
        </span>
      </header>

      <div className="rc-table" style={{ "--cols": puzzle.cols, "--rows": puzzle.rows } as CSSProperties}>
        <div className="rc-status">
          <h1>{solved ? "Synchronized!" : lost ? "Wrong ports" : `${plural(left, "step")} left`}</h1>
          <p role="status">
            {solved
              ? "Every program is done and everyone is home."
              : lost
                ? `All programs are done, but ${list(away)} ${away.length > 1 ? "aren't" : "isn't"} home. Rewind and try another order.`
                : message || "Tap a thread to give it the turn. Get everyone onto their own port."}
          </p>
        </div>

        <div className="rc-play">
          <div ref={stageRef} className="rc-stage">
            <Board puzzle={puzzle} states={states} last={order.at(-1)} hint={hint} onStep={solved ? undefined : stepThread} />
          </div>
          <Trace puzzle={puzzle} states={states} order={order} onRewind={solved ? undefined : turns => change(rewind(play, turns))} />
        </div>

        <div className="rc-side">
          {puzzle.threads.map((t, i) => {
            const used = state.used[i]!;
            const op = t.program[used];
            const home = state.at[i] === t.port;
            const mood = op ? "running" : home ? "home" : "lost";
            return (
              <button
                key={i}
                className={hint === i ? "rc-thread hinted" : "rc-thread"}
                data-thread={i}
                onClick={() => stepThread(i)}
                disabled={!op || solved}
                aria-label={`Thread ${THREAD_NAMES[i]}: ${op ? `next step ${WORD[op]}, ${t.program.length - used} left` : home ? "done and home" : "done, not home"}`}
              >
                <Daemon thread={i} facing={op} mood={mood} />
                <span className="rc-tape" aria-hidden="true">
                  {t.program.map((o, n) => (
                    <i key={n} className={n < used ? "used" : n === used ? "next" : undefined}>
                      {ARROW[o]}
                    </i>
                  ))}
                </span>
                <kbd aria-hidden="true">{i + 1}</kbd>
              </button>
            );
          })}
          <div className="rc-actions">
            <button className="btn" onClick={onUndo} disabled={none || solved}>
              Undo
            </button>
            <button className="btn" onClick={onRestart} disabled={none || solved}>
              Restart
            </button>
            <button className={lost ? "btn primary" : "btn"} onClick={showHint} disabled={solved}>
              Hint <small>−{HELP_COST}</small>
            </button>
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} className="rc-round-field" aria-hidden="true" />

      <dialog ref={dialogRef} className="rc-dialog" aria-labelledby="rules-title" onClose={() => setRulesOpen(false)}>
        <h2 id="rules-title">How to play</h2>
        {rulesOpen && <Rules />}
        <button className="btn primary" onClick={() => dialogRef.current?.close()}>
          Got it
        </button>
      </dialog>
    </section>
  );
}
