import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Confetti, CountUp } from "@core/components/Effects";
import { createField, toneColor, type Field } from "@core/particles";
import { recordDaily } from "@core/profile";
import { modeLabel } from "@shared/games";
import { MODE_KEYS, type Mode } from "@shared/sudo-ku/daily";
import { asText, bitsOf, conflicts, full, isFull, letterOf, units } from "@shared/sudo-ku/grid";
import { allows, clear, HELP_COST, hint, isDone, isUntouched, MAX_SCORE, restart, score, setBit, setDigit, squares as squaresOf, tally, unitName, type Play } from "@shared/sudo-ku/play";
import { clock, firstVisit, loadDaily, MODE_TONE, prefersStill, rankFor, shareText, statusOf, type GameState } from "../session";
import { Grid } from "./Grid";
import { Rules } from "./Rules";
import "./round.css";

interface Props {
  game: GameState;
  onPlay: (play: Play) => void;
  /** Called every second of actual playing time. */
  onTime: (ms: number) => void;
  onStart: (mode: Mode, daily: boolean) => void;
  onQuit: () => void;
}

const TICK_MS = 1000;
const NONE: number[] = [];

export function Round({ game, onPlay, onTime, onStart, onQuit }: Props) {
  const { play, mode, day, daily } = game;
  const { puzzle, marks } = play;
  const { size } = puzzle;
  const solved = isDone(play);
  const bad = useMemo(() => conflicts(size, marks), [size, marks]);
  const denied = !solved && isFull(size, marks);
  const tone = MODE_TONE[mode];

  const [picked, setPicked] = useState<number[]>(NONE);
  const [hinted, setHinted] = useState<number[]>(NONE);
  const [message, setMessage] = useState("");
  const [past, setPast] = useState<Play[]>([]);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  /** Only celebrate a win that happens now, not one that's looked at again. */
  const [wasDone] = useState(solved);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const field = useRef<Field | null>(null);
  const cursor = picked.at(-1);

  // No drifting symbols behind the grid: the canvas only wakes up for sparks.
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

  const points = score(play);
  const squares = squaresOf(play);
  useEffect(() => {
    if (!solved) return;
    setPicked(NONE);
    setHinted(NONE);
    if (daily) recordDaily({ game: "sudo-ku", day, mode, points, squares, highlights: play.help === 0 ? 1 : 0 });
    if (wasDone) return;
    const box = stageRef.current!.getBoundingClientRect();
    field.current?.burst(box.left + box.width / 2, box.top + box.height / 2, toneColor(tone), 90);
  }, [solved, wasDone, daily, day, mode, points, squares, play.help, tone]);

  const change = (next: Play, text = "") => {
    setHinted(NONE);
    setMessage(text);
    if (next === play) return;
    setPast(p => [...p.slice(-199), play]);
    onPlay(next);
  };

  const putDigit = (digit: number) => {
    if (digit >= size.n) return;
    if (!picked.length) return setMessage("Pick a cell first.");
    if (picked.length === 1 && !allows(play, cursor!, digit)) {
      const clue = puzzle.clue[cursor!]!;
      return setMessage(
        clue === full(size) ? "That cell is a clue." : `The clue says ${asText(size, clue, puzzle.solution[cursor!]! & clue)}, and ${digit} is ${asText(size, full(size), digit)}.`
      );
    }
    change(setDigit(play, picked, digit));
  };
  const putBit = (bit: number, on: boolean) => {
    if (!picked.length) return setMessage("Pick a cell first.");
    change(setBit(play, picked, bit, on));
  };
  /** The key for a switch goes on, off, unknown, on… */
  const cycleBit = (bit: number) => {
    if (cursor === undefined) return;
    // Choosing "off" for a switch that is off already takes it away again.
    putBit(bit, !(marks.known[cursor]! & bit));
  };
  const onUndo = () => {
    const last = past.at(-1);
    if (!last || solved) return;
    setPast(p => p.slice(0, -1));
    setHinted(NONE);
    setMessage("");
    onPlay({ ...last, help: play.help });
  };
  const showHint = () => {
    const h = hint(play);
    if (!h) return;
    change(h.play, h.text);
    setHinted(h.cells);
    setPicked([h.cells[0]!]);
  };

  const onKey = (e: { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean; shiftKey: boolean; preventDefault: () => void }) => {
    const key = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && key === "z") {
      e.preventDefault();
      return onUndo();
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const arrow = { arrowup: -size.n, arrowdown: size.n, arrowleft: -1, arrowright: 1 }[key];
    if (arrow !== undefined) {
      e.preventDefault();
      const from = cursor ?? 0;
      const to = from + arrow;
      const inside = Math.abs(arrow) === 1 ? Math.floor(to / size.n) === Math.floor(from / size.n) : to >= 0 && to < size.n * size.n;
      const cell = cursor === undefined || !inside || to < 0 ? from : to;
      return setPicked(e.shiftKey ? [...picked.filter(c => c !== cell), cell] : [cell]);
    }
    if (/^[0-7]$/.test(key)) putDigit(Number(key));
    else if (key === "backspace" || key === "delete") change(clear(play, picked));
    else if (key === "u") onUndo();
    else if (key === "h") showHint();
    else if (key === "escape") setPicked(NONE);
    else {
      const bit = bitsOf(size).find(b => letterOf(b) === key);
      if (bit) cycleBit(bit);
    }
  };
  const keyRef = useRef(onKey);
  keyRef.current = onKey;
  const keysOn = !solved && !rulesOpen;
  useEffect(() => {
    if (!keysOn) return;
    const listen = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [keysOn]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText(game));
      setCopyStatus("Copied!");
    } catch {
      setCopyStatus("Copying didn't work in this browser.");
    }
  };

  const open = marks.known.filter(k => k !== full(size)).length;
  const next = solved && daily ? MODE_KEYS.find(m => statusOf(loadDaily(m, day)) !== "done") : undefined;
  const placed = (v: number) => marks.known.filter((k, i) => k === full(size) && marks.on[i] === v).length;
  const near = cursor === undefined ? [] : units(size).filter(u => u.cells.includes(cursor));

  return (
    <section className={`sk-round${solved ? " is-solved" : ""}${denied ? " is-denied" : ""}`} data-tone={denied ? "zero" : tone}>
      <div className="sk-round-glow" aria-hidden="true" />
      {solved && !wasDone && play.help === 0 && <Confetti />}

      <header className="sk-hud">
        <span className="sk-hud-mode">
          {modeLabel("sudo-ku", mode)}
          <small>{daily ? "daily" : "practice"}</small>
        </span>
        <span>
          <b>{clock(game.elapsed)}</b>
        </span>
        <span title={`Every hint costs ${HELP_COST}`}>
          <b>{points}</b> pts
        </span>
        <span className="sk-hud-buttons">
          <button className="btn ghost" onClick={openRules}>
            Rules
          </button>
          <button className="btn ghost" onClick={onQuit} title={daily ? "Your progress is saved" : undefined}>
            {solved ? "Menu" : "Quit"}
          </button>
        </span>
      </header>

      <div className="sk-table" data-n={size.n} style={{ "--n": size.n } as CSSProperties}>
        <div ref={stageRef} className="sk-stage">
          <Grid size={size} marks={marks} clue={puzzle.clue} picked={picked} hinted={hinted} bad={bad} onPick={solved ? undefined : setPicked} />
        </div>

        {solved ? (
          <div className="sk-won">
            <p className="sk-shell">
              $ sudo ku
              <br />
              <b>Permission granted.</b>
            </p>
            <h1>{rankFor(points)}</h1>
            <p className="sk-score">
              <CountUp value={points} duration={900} />
              <small>/ {MAX_SCORE}</small>
              <span>{squares}</span>
            </p>
            <p className="muted">
              {clock(game.elapsed)} · {play.help === 0 ? "no hints" : `${play.help} ${play.help === 1 ? "hint" : "hints"}`}
            </p>
            <div className="sk-won-buttons">
              {next && (
                <button className="btn primary" onClick={() => onStart(next, true)}>
                  Next: {modeLabel("sudo-ku", next)} →
                </button>
              )}
              <button className={next ? "btn" : "btn primary"} onClick={copy}>
                Copy result
              </button>
              <button className="btn" onClick={() => onStart(mode, false)}>
                {daily ? "Practice" : "Another grid"}
              </button>
            </div>
            <p className="muted" role="status">
              {copyStatus}
            </p>
          </div>
        ) : (
          <div className="sk-side">
            <div className="sk-status">
              <h1>{denied ? "Permission denied" : `${open} to go`}</h1>
              <p role="status">
                {denied
                  ? "Everything is filled in, but the red cells break a rule."
                  : message || (bad.size ? "The red cells can't all be right." : picked.length ? "" : "Pick a cell, or drag over a few at once.")}
              </p>
            </div>

            {/* How often each switch is on (coloured) and off (grey) around the cursor. At half, the rest can be filled in. */}
            <div className="sk-quota" style={{ "--bits": size.bits } as CSSProperties}>
              {(["row", "column", "box"] as const).map((kind, k) => (
                <div key={kind} className="sk-quota-unit">
                  <span>{kind}</span>
                  {bitsOf(size).map(bit => {
                    const unit = near[k];
                    const t = unit && tally(size, marks, unit, bit);
                    const letter = letterOf(bit);
                    const ready = t && t.rest !== null;
                    return (
                      <button
                        key={bit}
                        data-bit={letter}
                        className={ready ? "ready" : undefined}
                        disabled={!ready}
                        onClick={() => change(setBit(play, t!.open, bit, t!.rest!))}
                        title={ready ? `Fill in the rest: ${t.rest ? `all ${letter}` : `no ${letter}`}` : undefined}
                        aria-label={
                          unit && t ? `${letter} in ${unitName(unit)}: ${t.on} on, ${t.off} off${ready ? `. Set the rest ${t.rest ? "on" : "off"}` : ""}` : `${letter} per ${kind}`
                        }
                      >
                        <b>{letter}</b>
                        <span className="sk-meter" aria-hidden="true">
                          {Array.from({ length: size.n }, (_, i) => (
                            <i key={i} className={!t ? undefined : i < t.on ? "on" : i >= size.n - t.off ? "off" : undefined} />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="sk-pad">
              <div className="sk-digits">
                {Array.from({ length: size.n }, (_, v) => (
                  <button key={v} className={placed(v) >= size.n ? "spent" : undefined} onClick={() => putDigit(v)} aria-label={`${v}, ${asText(size, full(size), v)}`}>
                    <b>{v}</b>
                    <span aria-hidden="true">{asText(size, full(size), v)}</span>
                  </button>
                ))}
              </div>
              <div className="sk-switches">
                {bitsOf(size).map(bit => {
                  const letter = letterOf(bit);
                  const known = cursor !== undefined && marks.known[cursor]! & bit;
                  const on = cursor !== undefined && marks.on[cursor]! & bit;
                  return (
                    <div key={bit} data-bit={letter} role="group" aria-label={`Switch ${letter}`}>
                      <button className={known && on ? "set" : undefined} onClick={() => putBit(bit, true)} aria-label={`${letter} on`} aria-pressed={Boolean(known && on)}>
                        {letter}
                      </button>
                      <button className={known && !on ? "set no" : "no"} onClick={() => putBit(bit, false)} aria-label={`${letter} off`} aria-pressed={Boolean(known && !on)}>
                        no {letter}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="sk-actions">
              <button className="btn" onClick={onUndo} disabled={!past.length}>
                Undo
              </button>
              <button className="btn" onClick={() => change(clear(play, picked))} disabled={!picked.length}>
                Clear
              </button>
              <button className="btn" onClick={() => change(restart(play))} disabled={isUntouched(play)}>
                Restart
              </button>
              <button className="btn" onClick={showHint}>
                Hint <small>−{HELP_COST}</small>
              </button>
            </div>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="sk-round-field" aria-hidden="true" />

      <dialog ref={dialogRef} className="sk-dialog" aria-labelledby="rules-title" onClose={() => setRulesOpen(false)}>
        <h2 id="rules-title">How to play</h2>
        {rulesOpen && <Rules />}
        <button className="btn primary" onClick={() => dialogRef.current?.close()}>
          Got it
        </button>
      </dialog>
    </section>
  );
}
