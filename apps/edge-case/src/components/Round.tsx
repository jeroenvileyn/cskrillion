import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { buildIndex, match, normalize } from "@shared/edge-case/matcher";
import { tierInfo } from "@shared/edge-case/tiers";
import type { Prompt } from "@shared/edge-case/types";
import { ANCHOR_PX, prefersStill } from "../game/descent";
import { createField, toneColor, type Field } from "@core/particles";
import { ROUND_SECONDS, THEME_LABEL, type RoundResult } from "../game/session";
import { Bug } from "@core/components/Bug";
import { LayerArt } from "./LayerArt";
import "./stack.css";
import "./round.css";

interface Props {
  prompt: Prompt;
  roundNumber: number;
  totalRounds: number;
  score: number;
  results: readonly RoundResult[];
  onFinish: (result: RoundResult) => void;
  onQuit: () => void;
}

const LOW_MS = 6000;

export function Round({ prompt, roundNumber, totalRounds, score, results, onFinish, onQuit }: Props) {
  const index = useMemo(() => buildIndex(prompt), [prompt]);
  const deadline = useRef(Date.now() + ROUND_SECONDS * 1000);
  const finished = useRef(false);
  const rejected = useRef(new Set<string>());
  /** Rejected answers as typed, kept for the results screen (state would be stale inside the timer). */
  const rejectedList = useRef<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const field = useRef<Field | null>(null);

  const [left, setLeft] = useState(ROUND_SECONDS * 1000);
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);

  const finish = (result: Omit<RoundResult, "promptId">) => {
    if (finished.current) return;
    finished.current = true;
    const rejectedAnswers = rejectedList.current.length ? { rejected: [...rejectedList.current] } : {};
    onFinish({ promptId: prompt.id, ...result, ...rejectedAnswers });
  };

  useEffect(() => {
    inputRef.current?.focus();
    const id = setInterval(() => {
      const remaining = Math.max(0, deadline.current - Date.now());
      setLeft(remaining);
      if (remaining <= 0) finish({ answer: null, tier: "miss", points: 0 });
    }, 100);
    return () => clearInterval(id);
  }, []); // runs once per round: the parent remounts this component for each prompt

  useEffect(() => {
    if (prefersStill()) return;
    const f = createField(canvasRef.current!);
    field.current = f;
    return () => {
      f.destroy();
      field.current = null;
    };
  }, []);

  /** A rejected answer: the terminal shakes and the bug flinches. */
  const reject = () => {
    const form = formRef.current;
    if (!form) return;
    form.classList.remove("shake");
    void form.offsetWidth; // restart the CSS animation
    form.classList.add("shake");
    inputRef.current?.select();
    setMisses(n => n + 1);
    field.current?.burst(window.innerWidth / 2, ANCHOR_PX + 32, toneColor("zero"), 14);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const answer = text.trim();
    if (!answer || finished.current) return;

    const result = match(prompt, index, answer);
    if (result.kind === "match") {
      return finish({ answer: result.answer.display, tier: result.answer.tier, points: tierInfo(result.answer.tier).points });
    }
    if (result.kind === "ambiguous") {
      setFeedback(`Close to several answers (${result.options.slice(0, 3).join(", ")}). Be more specific.`);
      return reject();
    }

    const key = normalize(answer, prompt.strip);
    if (rejected.current.has(key)) {
      setFeedback("Already tried that one.");
    } else {
      rejected.current.add(key);
      rejectedList.current.push(answer);
      setAttempts(a => [...a, answer]);
      setFeedback("Not in the database. Try another answer.");
    }
    reject();
  };

  const seconds = Math.ceil(left / 1000);
  const low = left < LOW_MS;

  return (
    <section
      className={`ask${low ? " low" : ""}${text ? " typing" : ""}`}
      data-theme={prompt.theme}
      style={{ "--anchor": `${ANCHOR_PX}px` } as CSSProperties}
    >
      <canvas ref={canvasRef} className="ask-field" aria-hidden="true" />

      <div className="ask-stage">
        <div className="ask-glow" aria-hidden="true" />
        <div className="ask-count" aria-hidden="true">
          {seconds}
        </div>

        <header className="ask-hud">
          <span className="ask-round">
            Round {roundNumber}/{totalRounds}
          </span>
          <span className="ask-pips" aria-hidden="true">
            {Array.from({ length: totalRounds }, (_, i) => {
              const r = results[i];
              if (i === roundNumber - 1) return <i key={i} className="now" />;
              return <i key={i} className={r ? "played" : undefined} data-tone={r?.tier} />;
            })}
          </span>
          <span className="ask-theme">{THEME_LABEL[prompt.theme]}</span>
          <span className="ask-score">
            <b>{score}</b> pts
          </span>
          <button className="btn ghost" onClick={onQuit}>
            Quit
          </button>
        </header>

        <div className="ask-bug" aria-hidden="true">
          <div key={misses} className={misses ? "flinch" : "lower"}>
            <div className="swing">
              <div className="thread" />
              <Bug />
            </div>
          </div>
        </div>

        <h2 className="prompt">{prompt.prompt}</h2>

        <form ref={formRef} className="terminal" autoComplete="off" onSubmit={submit}>
          <div className="terminal-bar" aria-hidden="true">
            <span>~/edgecase</span>
            <span className="terminal-clock">00:{String(seconds).padStart(2, "0")}</span>
          </div>
          <div className="terminal-line">
            <span className="caret" aria-hidden="true">
              $
            </span>
            <input
              ref={inputRef}
              className="answer-input"
              type="text"
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              enterKeyHint="go"
              maxLength={80}
              placeholder="something rare"
              aria-label="Your answer"
              value={text}
              onChange={e => setText(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn primary">
              Drop it <span aria-hidden="true">↓</span>
            </button>
          </div>
          <div className="fuse" aria-hidden="true">
            <i style={{ transform: `scaleX(${left / (ROUND_SECONDS * 1000)})` }} />
          </div>
        </form>

        <p className="feedback" role="status">
          {feedback}
        </p>

        <ul className="attempts" aria-label="Rejected answers">
          {attempts.map(a => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </div>

      <div className="ask-below" data-tone="hello" aria-hidden="true">
        <LayerArt tier="hello" />
      </div>
    </section>
  );
}
