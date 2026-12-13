import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildIndex } from "../../shared/matcher";
import type { Prompt, TierKey } from "../../shared/types";
import { shuffle, type RoundResult } from "../game/session";
import { Descent, ignoreHeldKey } from "./Descent";
import { TierTag } from "./TierTag";

interface Props {
  prompt: Prompt;
  result: RoundResult;
  isLast: boolean;
  onNext: () => void;
}

const SHOWCASE: { tier: TierKey; count: number }[] = [
  { tier: "zero", count: 1 },
  { tier: "root", count: 3 },
  { tier: "senior", count: 3 }
];

export function Reveal({ prompt, result, isLast, onNext }: Props) {
  const nextRef = useRef<HTMLButtonElement>(null);
  const [landed, setLanded] = useState(false);
  const onLanded = useCallback(() => setLanded(true), []);
  useEffect(() => {
    if (landed) nextRef.current?.focus({ preventScroll: true });
  }, [landed]);

  const others = useMemo(() => {
    const { answers } = buildIndex(prompt);
    return SHOWCASE.map(({ tier, count }) => ({
      tier,
      names: shuffle(answers.filter(a => a.tier === tier && a.display !== result.answer)).slice(0, count).map(a => a.display)
    })).filter(row => row.names.length > 0);
  }, [prompt, result.answer]);

  return (
    <section className="screen">
      <p className="muted">{prompt.prompt}</p>
      <Descent result={result} onLanded={onLanded} />

      {landed && (
        <div className="aftermath">
          <h3>Rare answers you could have given</h3>
          <ul className="others">
            {others.map(row => (
              <li key={row.tier} className="other-row">
                <TierTag tier={row.tier} />
                <span className="other-answers">{row.names.join(", ")}</span>
              </li>
            ))}
          </ul>

          <button ref={nextRef} className="btn primary" onClick={onNext} onKeyDown={ignoreHeldKey}>
            {isLast ? "See results" : "Next round"}
          </button>
        </div>
      )}
    </section>
  );
}
