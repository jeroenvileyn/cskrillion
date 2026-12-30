import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createField, toneColor, type Field } from "@core/particles";
import { COLORS, packetId, packetName, packetOf, PORTS, SHAPES } from "@shared/firewall/packets";
import { FREE_PROBES, HELP_COST, lockIn, pot, predict, PROBE_COST, rulesLeft, seenBy, send, startPredicting, takeHint, testsOf, type Play } from "@shared/firewall/play";
import { rulesOf } from "@shared/firewall/rules";
import { modeLabel } from "@shared/games";
import { clock, firstVisit, MODE_TONE, prefersStill, type GameState } from "../session";
import { Evidence } from "./Evidence";
import { Packet } from "./Packet";
import { Rules } from "./Rules";
import { Wall } from "./Wall";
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
/** The predictions turn over one by one, then the results follow. */
const REVEAL_MS = 420;
const VICTORY_MS = REVEAL_MS * 5 + 1300;
/** When the packet hits the wall. */
const IMPACT_MS = 400;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function Round({ game, onPlay, onTime, onDone, onQuit }: Props) {
  const { play, mode } = game;
  const { rule } = play.puzzle;
  const { guesses, locked } = play;
  const seen = useMemo(() => new Set(seenBy(play)), [play]);
  const left = useMemo(() => rulesLeft(play), [play]);
  const tests = useMemo(() => (guesses ? testsOf(play) : []), [play, guesses]);

  const [draft, setDraft] = useState(() => play.probes.at(-1) ?? play.puzzle.examples[0]!);
  /** Only set for packets sent on this visit, so resuming doesn't replay anything. */
  const [sent, setSent] = useState<{ id: number; blocked: boolean; n: number }>();
  const [sure, setSure] = useState(false);
  const [message, setMessage] = useState("");
  const [rulesOpen, setRulesOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const field = useRef<Field | null>(null);
  const tone = MODE_TONE[mode];

  // No drifting symbols behind the game: the canvas only wakes up for sparks.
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

  // The clock stops while the rules are open, the tab is hidden or the predictions are in.
  useEffect(() => {
    if (locked || rulesOpen) return;
    const id = setInterval(() => {
      if (!document.hidden) onTime(TICK_MS);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [locked, rulesOpen, onTime]);

  useEffect(() => {
    if (!locked) return;
    const id = setTimeout(onDone, prefersStill() ? 1500 : VICTORY_MS);
    return () => clearTimeout(id);
  }, [locked, onDone]);

  // Sparks when a packet hits the wall.
  useEffect(() => {
    if (!sent?.blocked) return;
    const id = setTimeout(() => {
      const box = stageRef.current?.getBoundingClientRect();
      if (box) field.current?.burst(box.left + box.width / 2 - 44, box.top + box.height / 2, toneColor("fire"), 16);
    }, IMPACT_MS);
    return () => clearTimeout(id);
  }, [sent]);

  const known = seen.has(draft);
  const nextCosts = play.probes.length >= FREE_PROBES[mode];
  const hintsLeft = rule.hints.length - play.hints;

  const setPart = (attr: 0 | 1 | 2, value: number) => {
    const parts = [...packetOf(draft)] as [number, number, number];
    parts[attr] = value;
    setDraft(packetId(parts));
    setSure(false);
  };

  const onSend = () => {
    if (guesses) return;
    setSure(false);
    if (known) return setMessage(`You already know that one: it's ${rule.blocks[draft] ? "blocked" : "allowed"}. Change something.`);
    const next = send(play, draft);
    const blocked = rule.blocks[draft] === 1;
    const now = rulesLeft(next);
    setSent({ id: draft, blocked, n: next.probes.length });
    setMessage(
      `${blocked ? "Blocked" : "Allowed"}: ${packetName(draft)}. ${
        now === 1 ? "That settles it: only one rule fits now. Do you see it?" : now === left ? "Every rule that was left expected that." : `That rules out ${left - now}.`
      }`
    );
    onPlay(next);
  };

  const onHint = () => {
    const next = takeHint(play);
    if (next === play) return;
    setMessage(`This is true about the rule: ${rule.hints[next.hints - 1]}`);
    onPlay(next);
  };

  const onReady = () => {
    if (!sure) return setSure(true);
    setMessage("");
    onPlay(startPredicting(play));
    window.scrollTo(0, 0);
  };

  const keys = useRef({ setPart, onSend, onHint });
  keys.current = { setPart, onSend, onHint };
  const keysOn = !guesses && !rulesOpen;
  useEffect(() => {
    if (!keysOn) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      const color = COLORS.findIndex(c => c[0] === key);
      const shape = SHAPES.findIndex(s => s[0] === key);
      if (color >= 0) keys.current.setPart(0, color);
      else if (shape >= 0) keys.current.setPart(1, shape);
      else if (/^[1-8]$/.test(key)) keys.current.setPart(2, Number(key) - 1);
      else if (key === "h") keys.current.onHint();
      else if (key === "enter" && !e.repeat) {
        // Enter sends the packet, also right after clicking a colour, shape or port. Other buttons keep their own Enter.
        const button = (e.target as HTMLElement).closest("button, a");
        if (button && !button.closest(".fw-build")) return;
        e.preventDefault();
        keys.current.onSend();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keysOn]);

  const [color, shape, port] = packetOf(draft);
  const total = rulesOf(mode).length;
  const ready = guesses?.every(g => g !== null) ?? false;

  return (
    <section className="fw-round" data-tone={tone}>
      <div className="fw-round-glow" aria-hidden="true" />

      <header className="fw-hud">
        <span className="fw-hud-mode">
          {modeLabel("firewall", mode)}
          <small>{game.daily ? "daily" : "practice"}</small>
        </span>
        <span>
          <b>{clock(game.elapsed)}</b>
        </span>
        <span title={`${FREE_PROBES[mode]} packets are free, then ${PROBE_COST} points each. A hint costs ${HELP_COST}.`}>
          <b>{pot(play)}</b> pts
        </span>
        <span className="fw-hud-buttons">
          <button className="btn ghost" onClick={openRules}>
            Rules
          </button>
          <button className="btn ghost" onClick={onQuit} title={game.daily ? "Your progress is saved" : undefined}>
            Quit
          </button>
        </span>
      </header>

      <div className="fw-table">
        <div className="fw-status">
          <h1>{locked ? "Moment of truth…" : guesses ? "What will it do?" : left === 1 ? "Only one rule fits" : `${left} rules still fit`}</h1>
          {!guesses && (
            <div className="fw-meter" aria-hidden="true">
              <i style={{ transform: `scaleX(${Math.log(left) / Math.log(total)})` }} />
            </div>
          )}
          <p role="status">
            {locked
              ? ""
              : guesses
                ? "No more test packets. Predict what happens to these five, then lock it in."
                : message || "The firewall follows one secret rule. Build a packet, send it, and see what happens."}
          </p>
          {play.hints > 0 && (
            <ul className="fw-hints">
              {rule.hints.slice(0, play.hints).map(h => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
        </div>

        {guesses ? (
          <div className="fw-predict">
            <ol>
              {tests.map((id, i) => {
                const guess = guesses[i];
                const right = guess === rule.blocks[id];
                return (
                  <li key={id} className={locked ? `revealed ${right ? "right" : "wrong"}` : undefined} style={{ animationDelay: `${i * REVEAL_MS}ms` }}>
                    <div className="fw-test-packet">
                      <Packet id={id} />
                    </div>
                    <span className="fw-test-name">{packetName(id)}</span>
                    <div className="fw-choice" role="group" aria-label={packetName(id)}>
                      {([0, 1] as const).map(v => (
                        <button key={v} data-v={v} aria-pressed={guess === v} disabled={locked} onClick={() => onPlay(predict(play, i, v))}>
                          {v ? "Blocked" : "Allowed"}
                        </button>
                      ))}
                    </div>
                    <b className="fw-mark" style={{ animationDelay: `${i * REVEAL_MS}ms` }}>
                      {locked && (right ? "✓" : "✗")}
                    </b>
                  </li>
                );
              })}
            </ol>
            <button className="btn primary fw-lock" disabled={!ready || locked} onClick={() => onPlay(lockIn(play))}>
              {ready ? "Lock it in" : `${plural(guesses.filter(g => g === null).length, "packet")} to go`}
            </button>
          </div>
        ) : (
          <div className="fw-lab">
            <div ref={stageRef}>
              <Wall sent={sent} waiting={draft} />
            </div>
            <div className="fw-build">
              <div className="fw-row" role="group" aria-label="Colour">
                {COLORS.map((c, i) => (
                  <button key={c} data-color={c} aria-pressed={color === i} onClick={() => setPart(0, i)}>
                    {c}
                  </button>
                ))}
              </div>
              <div className="fw-row" role="group" aria-label="Shape" data-color={COLORS[color]}>
                {SHAPES.map((s, i) => (
                  <button key={s} aria-label={s} title={s} aria-pressed={shape === i} onClick={() => setPart(1, i)}>
                    <span>
                      <Packet id={packetId([color, i, 0])} port={false} />
                    </span>
                  </button>
                ))}
              </div>
              <div className="fw-row fw-ports" role="group" aria-label="Port" data-color={COLORS[color]}>
                {PORTS.map((n, i) => (
                  <button key={n} aria-label={`port ${n}`} aria-pressed={port === i} onClick={() => setPart(2, i)}>
                    {n}
                  </button>
                ))}
              </div>
              <button className="btn primary fw-send" onClick={onSend} aria-disabled={known}>
                {known ? `Already known: ${rule.blocks[draft] ? "blocked" : "allowed"}` : "Send packet"}
                {!known && nextCosts && <small>−{PROBE_COST}</small>}
              </button>
            </div>
            <div className="fw-actions">
              <button className="btn" onClick={onHint} disabled={hintsLeft === 0}>
                {hintsLeft ? "Hint" : "No more hints"} {hintsLeft > 0 && <small>−{HELP_COST}</small>}
              </button>
              <button className={sure ? "btn sure" : "btn"} onClick={onReady}>
                {sure ? "Sure? No more packets after this" : "I know the rule →"}
              </button>
            </div>
          </div>
        )}

        <div className="fw-notes">
          <Evidence
            label="What you know so far"
            verdict={id => (seen.has(id) ? rule.blocks[id] : undefined)}
            selected={guesses ? undefined : draft}
            onPick={
              guesses
                ? undefined
                : id => {
                    setDraft(id);
                    setSure(false);
                  }
            }
          />
          <p className="fw-count">
            {plural(play.probes.length, "packet")} sent
            {!guesses && (nextCosts ? ` · every next one costs ${PROBE_COST}` : ` · ${FREE_PROBES[mode] - play.probes.length} more for free`)}
          </p>
        </div>
      </div>

      <canvas ref={canvasRef} className="fw-round-field" aria-hidden="true" />

      <dialog ref={dialogRef} className="fw-dialog" aria-labelledby="rules-title" onClose={() => setRulesOpen(false)}>
        <h2 id="rules-title">How to play</h2>
        {rulesOpen && <Rules mode={mode} />}
        <button className="btn primary" onClick={() => dialogRef.current?.close()}>
          Got it
        </button>
      </dialog>
    </section>
  );
}
