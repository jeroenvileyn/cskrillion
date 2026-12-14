import { useEffect, useMemo, useRef, useState } from "react";
import { Confetti, CountUp } from "@core/components/Effects";
import { bugLines, codeLines, MAX_TRIES, ROUND_SECONDS, TRY_POINTS } from "@shared/spot-the-bug/daily";
import { scoreRound } from "@shared/spot-the-bug/scoring";
import type { Snippet } from "@shared/spot-the-bug/types";
import { highlight } from "../highlight";
import type { RoundState } from "../session";

const LANG_LABEL: Record<Snippet["lang"], string> = {
  python: "Python", javascript: "JavaScript", typescript: "TypeScript", c: "C", go: "Go", java: "Java",
  php: "PHP", sql: "SQL", bash: "Bash", rust: "Rust", csharp: "C#"
};

interface Props {
  snippet: Snippet;
  state: RoundState;
  roundNumber: number;
  totalRounds: number;
  score: number;
  onClick: (line: number) => void;
  onTimeout: () => void;
  onNext: () => void;
  onQuit: () => void;
  isLast: boolean;
}

export function Round({ snippet, state, roundNumber, totalRounds, score, onClick, onTimeout, onNext, onQuit, isLast }: Props) {
  const lines = useMemo(() => codeLines(snippet), [snippet]);
  const right = useMemo(() => bugLines(snippet), [snippet]);
  const result = scoreRound(snippet, state.clicks);
  const found = result.tries > 0;
  const triesLeft = MAX_TRIES - state.clicks.length;

  const [left, setLeft] = useState(ROUND_SECONDS);
  const [shake, setShake] = useState<number | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (state.done) return;
    const end = Date.now() + ROUND_SECONDS * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, (end - Date.now()) / 1000);
      setLeft(s);
      if (s <= 0) {
        clearInterval(id);
        onTimeout();
      }
    }, 100);
    return () => clearInterval(id);
  }, [state.done, onTimeout]);

  useEffect(() => {
    if (state.done) nextRef.current?.focus();
  }, [state.done]);

  const click = (n: number) => {
    if (state.done || state.clicks.includes(n)) return;
    if (!right.includes(n)) {
      setShake(n);
      setTimeout(() => setShake(s => (s === n ? null : s)), 400);
    }
    onClick(n);
  };

  const lineClass = (n: number) => {
    const classes = ["code-line"];
    if (state.clicks.includes(n)) classes.push(right.includes(n) ? "hit" : "miss");
    else if (state.done && right.includes(n)) classes.push("answer");
    if (shake === n) classes.push("shake");
    return classes.join(" ");
  };

  return (
    <section className="screen spot-round">
      {state.done && found && result.tries === 1 && <Confetti pieces={40} />}
      <div className="round-head">
        <span className="muted">
          Snippet {roundNumber}/{totalRounds} · <span className="lang">{LANG_LABEL[snippet.lang]}</span>
        </span>
        <span className="muted">
          Score <strong className="mono">{score}</strong>
        </span>
      </div>

      {/* Kept on screen when the round ends, frozen, so the code doesn't jump while you're tapping. */}
      <div className="timer" aria-hidden="true">
        <div className={left <= 10 && !state.done ? "timer-fill low" : "timer-fill"} style={{ width: `${(left / ROUND_SECONDS) * 100}%` }} />
        <span className="timer-text">{Math.ceil(left)}s</span>
      </div>

      <h1 className="snippet-title">{snippet.title}</h1>
      <p className="lead">{snippet.context}</p>

      <p className="tries" aria-live="polite">
        {Array.from({ length: MAX_TRIES }, (_, i) => (
          <span key={i} className={i < triesLeft ? "try-dot" : "try-dot used"} />
        ))}
        <span className="muted small">
          {state.done
            ? "Round over"
            : state.clicks.length === 0
              ? `Tap the line with the bug · ${TRY_POINTS[0]} pts on the first try`
              : `Not that one. ${triesLeft} ${triesLeft === 1 ? "try" : "tries"} left · ${TRY_POINTS[state.clicks.length]} pts`}
        </span>
      </p>

      <div className={state.done ? "code done" : "code"} role="list" aria-label="Code, one button per line">
        {lines.map((text, i) => {
          const n = i + 1;
          const blank = !text.trim();
          return (
            <button
              key={n}
              role="listitem"
              className={lineClass(n)}
              onClick={() => click(n)}
              disabled={state.done || blank || state.clicks.includes(n)}
              aria-label={`Line ${n}: ${text.trim() || "blank"}`}
            >
              <span className="ln">{n}</span>
              <code>{highlight(text, snippet.lang)}</code>
            </button>
          );
        })}
      </div>

      {state.done && (
        <div className={found ? "verdict good" : "verdict bad"}>
          <p className="verdict-head">
            {found ? (
              <>
                {result.tries === 1 ? "Found it first try!" : `Found it on try ${result.tries}.`}{" "}
                <span className="pts">
                  +<CountUp value={result.points} />
                </span>
              </>
            ) : state.clicks.length >= MAX_TRIES ? (
              "Out of tries. The bug is highlighted."
            ) : (
              "Time's up. The bug is highlighted."
            )}
          </p>
          <p>{snippet.explanation}</p>
          <p className="fix-label muted small">Fix</p>
          <pre className="fix">
            <code>{highlight(snippet.fix, snippet.lang)}</code>
          </pre>
          {snippet.cwe && (
            <p className="small">
              <a href={`https://cwe.mitre.org/data/definitions/${snippet.cwe.slice(4)}.html`} target="_blank" rel="noreferrer">
                {snippet.cwe}
              </a>
            </p>
          )}
          <div className="actions">
            <button ref={nextRef} className="btn primary" onClick={onNext}>
              {isLast ? "See results" : "Next snippet"}
            </button>
          </div>
        </div>
      )}

      {!state.done && (
        <button className="btn ghost small-btn" onClick={onQuit}>
          Quit
        </button>
      )}
    </section>
  );
}
