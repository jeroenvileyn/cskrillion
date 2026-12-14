import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Bug } from "@core/components/Bug";
import { CountUp } from "@core/components/Effects";
import { createField, toneColor, type Field } from "@core/particles";
import { bugLines, codeLines, MAX_TRIES, ROUND_SECONDS, TRY_POINTS, type Mode } from "@shared/spot-the-bug/daily";
import { scoreRound } from "@shared/spot-the-bug/scoring";
import type { Snippet } from "@shared/spot-the-bug/types";
import { highlight } from "../highlight";
import { LANG_EXT, LANG_LABEL, MODE_TONE, prefersStill, toneFor, TRY_LABEL, type RoundState } from "../session";
import "./round.css";

interface Props {
  mode: Mode;
  snippet: Snippet;
  state: RoundState;
  roundNumber: number;
  totalRounds: number;
  score: number;
  /** Tries per finished round so far, to colour the progress pips. */
  past: number[];
  onClick: (line: number) => void;
  onTimeout: () => void;
  onNext: () => void;
  onQuit: () => void;
  isLast: boolean;
}

const LOW_MS = 10000;

/** A file name from the title. Never from the id: ids name the bug. */
const fileName = (s: Snippet) =>
  `${s.title.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}.${LANG_EXT[s.lang]}`;

export function Round({ mode, snippet, state, roundNumber, totalRounds, score, past, onClick, onTimeout, onNext, onQuit, isLast }: Props) {
  const lines = useMemo(() => codeLines(snippet), [snippet]);
  const right = useMemo(() => bugLines(snippet), [snippet]);
  const result = scoreRound(snippet, state.clicks);
  const found = result.tries > 0;
  const triesLeft = MAX_TRIES - state.clicks.length;

  const deadline = useRef(Date.now() + ROUND_SECONDS * 1000);
  const [left, setLeft] = useState(ROUND_SECONDS * 1000);
  const [flinch, setFlinch] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const field = useRef<Field | null>(null);
  const verdictRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (state.done) return;
    const id = setInterval(() => {
      const remaining = Math.max(0, deadline.current - Date.now());
      setLeft(remaining);
      if (remaining <= 0) {
        clearInterval(id);
        onTimeout();
      }
    }, 100);
    return () => clearInterval(id);
  }, [state.done, onTimeout]);

  useEffect(() => {
    if (prefersStill()) return;
    const f = createField(canvasRef.current!);
    field.current = f;
    return () => {
      f.destroy();
      field.current = null;
    };
  }, []);

  const tone = state.done ? toneFor(result.tries) : left < LOW_MS ? "try0" : MODE_TONE[mode];
  useEffect(() => {
    field.current?.setColor(toneColor(tone));
  }, [tone]);

  // When the round ends: the answer explodes in its colour, then the verdict scrolls into view.
  useEffect(() => {
    if (!state.done) return;
    const target = lineRefs.current[(found ? state.clicks[state.clicks.length - 1]! : right[0]!) - 1];
    if (target) {
      const box = target.getBoundingClientRect();
      field.current?.burst(box.left + Math.min(box.width, 420) / 2, box.top + box.height / 2, toneColor(toneFor(result.tries)), found ? 60 : 24);
    }
    const id = setTimeout(() => verdictRef.current?.scrollIntoView({ behavior: prefersStill() ? "auto" : "smooth", block: "nearest" }), 450);
    verdictRef.current?.querySelector<HTMLButtonElement>(".btn.primary")?.focus({ preventScroll: true });
    return () => clearTimeout(id);
  }, [state.done]); // only when the round ends

  const click = (n: number, el: HTMLButtonElement) => {
    if (state.done || state.clicks.includes(n)) return;
    if (!right.includes(n)) {
      const box = el.getBoundingClientRect();
      field.current?.burst(box.left + Math.min(box.width, 420) / 2, box.top + box.height / 2, toneColor("try0"), 14);
      setFlinch(f => f + 1);
    }
    onClick(n);
  };

  const lineClass = (n: number) => {
    if (state.clicks.includes(n)) return right.includes(n) ? "line hit" : "line miss";
    if (state.done && right.includes(n)) return "line answer";
    return "line";
  };

  const seconds = Math.ceil(left / 1000);

  return (
    <section className={`hunt${!state.done && left < LOW_MS ? " low" : ""}${state.done ? " over" : ""}`} data-tone={tone}>
      <canvas ref={canvasRef} className="hunt-field" aria-hidden="true" />
      <div className="hunt-glow" aria-hidden="true" />
      {!state.done && (
        <div className="hunt-count" aria-hidden="true">
          {seconds}
        </div>
      )}

      <header className="hunt-hud">
        <span className="hunt-round">
          Snippet {roundNumber}/{totalRounds}
        </span>
        <span className="hunt-pips" aria-hidden="true">
          {Array.from({ length: totalRounds }, (_, i) => {
            if (i === roundNumber - 1) return <i key={i} className={state.done ? "played" : "now"} data-tone={state.done ? toneFor(result.tries) : undefined} />;
            const t = past[i];
            return <i key={i} className={t !== undefined ? "played" : undefined} data-tone={t !== undefined ? toneFor(t) : undefined} />;
          })}
        </span>
        <span className="hunt-lang">{LANG_LABEL[snippet.lang]}</span>
        <span className="hunt-score">
          <b>{score}</b> pts
        </span>
        {!state.done && (
          <button className="btn ghost" onClick={onQuit}>
            Quit
          </button>
        )}
      </header>

      <div className="hunt-bug" aria-hidden="true">
        <div key={state.done ? "done" : flinch} className={state.done ? (found ? "pounce" : "flee") : flinch ? "flinch" : "lower"}>
          <div className="swing">
            <div className="thread" />
            <Bug />
          </div>
        </div>
      </div>

      <div className="hunt-body">
        <h2 className="hunt-title">{snippet.title}</h2>
        <p className="hunt-context">{snippet.context}</p>

        <div className="editor">
          <div className="editor-bar">
            <span>
              ~/{fileName(snippet)}
            </span>
            <span className="editor-tries" aria-label={`${triesLeft} of ${MAX_TRIES} tries left`}>
              {Array.from({ length: MAX_TRIES }, (_, i) => (
                <i key={i} className={i < triesLeft ? undefined : "used"} />
              ))}
            </span>
            <span className="editor-clock">{state.done ? "--:--" : `00:${String(seconds).padStart(2, "0")}`}</span>
          </div>
          <div className="editor-code" role="list" aria-label="Code, one button per line">
            {lines.map((text, i) => {
              const n = i + 1;
              const blank = !text.trim();
              return (
                <button
                  key={n}
                  ref={el => {
                    lineRefs.current[i] = el;
                  }}
                  role="listitem"
                  className={lineClass(n)}
                  style={{ "--i": i } as CSSProperties}
                  onClick={e => click(n, e.currentTarget)}
                  disabled={state.done || blank || state.clicks.includes(n)}
                  aria-label={`Line ${n}: ${text.trim() || "blank"}`}
                >
                  <span className="ln">{n}</span>
                  <code>{highlight(text, snippet.lang)}</code>
                </button>
              );
            })}
          </div>
          <div className="fuse" aria-hidden="true">
            <i style={{ transform: `scaleX(${state.done ? 0 : left / (ROUND_SECONDS * 1000)})` }} />
          </div>
        </div>

        {!state.done && (
          <p className="hunt-status" role="status">
            {state.clicks.length === 0
              ? `Tap the line with the bug · ${TRY_POINTS[0]} pts on the first try`
              : `Not that one. ${triesLeft} ${triesLeft === 1 ? "try" : "tries"} left · ${TRY_POINTS[state.clicks.length]} pts`}
          </p>
        )}

        {state.done && (
          <div ref={verdictRef} className="verdict" role="status">
            <div className="verdict-head">
              <div className="verdict-points">
                +<CountUp value={result.points} />
              </div>
              <div>
                <span className="try-tag" data-tone={toneFor(result.tries)}>
                  {TRY_LABEL[result.tries as 0 | 1 | 2 | 3]}
                </span>
                <p className="verdict-line">
                  {found
                    ? result.tries === 1
                      ? "Squashed on sight."
                      : `Got it on try ${result.tries}.`
                    : state.clicks.length >= MAX_TRIES
                      ? "Out of tries. Here's where it was hiding."
                      : "Time's up. Here's where it was hiding."}
                </p>
              </div>
            </div>
            <p className="verdict-why">{snippet.explanation}</p>
            <div className="verdict-fix">
              <span>fix</span>
              <code>{highlight(snippet.fix, snippet.lang)}</code>
            </div>
            <div className="verdict-actions">
              {snippet.cwe && (
                <a href={`https://cwe.mitre.org/data/definitions/${snippet.cwe.slice(4)}.html`} target="_blank" rel="noreferrer">
                  {snippet.cwe} ↗
                </a>
              )}
              <button className="btn primary" onClick={onNext}>
                {isLast ? "See results" : "Next snippet"} <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
