import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { buildIndex, match, normalize } from "@shared/edge-case/matcher";
import { tierInfo } from "@shared/edge-case/tiers";
import type { Prompt } from "@shared/edge-case/types";
import { ROUND_SECONDS, THEME_LABEL, type RoundResult } from "../game/session";

interface Props {
  prompt: Prompt;
  roundNumber: number;
  totalRounds: number;
  score: number;
  onFinish: (result: RoundResult) => void;
  onQuit: () => void;
}

export function Round({ prompt, roundNumber, totalRounds, score, onFinish, onQuit }: Props) {
  const index = useMemo(() => buildIndex(prompt), [prompt]);
  const deadline = useRef(Date.now() + ROUND_SECONDS * 1000);
  const finished = useRef(false);
  const rejected = useRef(new Set<string>());
  const inputRef = useRef<HTMLInputElement>(null);

  const [left, setLeft] = useState(ROUND_SECONDS * 1000);
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<string[]>([]);

  const finish = (result: Omit<RoundResult, "promptId">) => {
    if (finished.current) return;
    finished.current = true;
    onFinish({ promptId: prompt.id, ...result });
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

  const shake = () => {
    const input = inputRef.current;
    if (!input) return;
    input.classList.remove("shake");
    void input.offsetWidth; // restart the CSS animation
    input.classList.add("shake");
    input.select();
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
      return shake();
    }

    const key = normalize(answer, prompt.strip);
    if (rejected.current.has(key)) {
      setFeedback("Already tried that one.");
    } else {
      rejected.current.add(key);
      setAttempts(a => [...a, answer]);
      setFeedback("Not in the database. Try another answer.");
    }
    shake();
  };

  const ratio = left / (ROUND_SECONDS * 1000);

  return (
    <section className="screen">
      <div className="round-head">
        <span>
          Round {roundNumber} / {totalRounds}
        </span>
        <span className="theme-pill" data-theme={prompt.theme}>
          {THEME_LABEL[prompt.theme]}
        </span>
        <span className="muted round-score">{score} pts</span>
      </div>

      <div className="timer">
        <div className={left < 6000 ? "timer-fill low" : "timer-fill"} style={{ width: `${ratio * 100}%` }} />
        <span className="timer-text">{Math.ceil(left / 1000)}</span>
      </div>

      <h2 className="prompt">{prompt.prompt}</h2>

      <form className="answer-form" autoComplete="off" onSubmit={submit}>
        <span className="caret">$</span>
        <input
          ref={inputRef}
          className="answer-input"
          type="text"
          spellCheck={false}
          maxLength={80}
          placeholder="type an answer and press Enter"
          aria-label="Your answer"
          value={text}
          onChange={e => setText(e.target.value)}
          autoFocus
        />
        <button type="submit" className="btn primary">
          Submit
        </button>
      </form>

      <p className="feedback bad" role="status">
        {feedback}
      </p>

      <ul className="attempts" aria-label="Rejected answers">
        {attempts.map(a => (
          <li key={a} className="attempt">
            {a}
          </li>
        ))}
      </ul>

      <button className="btn ghost small-btn" onClick={onQuit}>
        Quit
      </button>
    </section>
  );
}
