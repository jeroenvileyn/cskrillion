import { useMemo, useRef, useEffect } from "react";
import { buildIndex } from "@shared/edge-case/matcher";
import { tierInfo } from "@shared/edge-case/tiers";
import type { Prompt, TierKey } from "@shared/edge-case/types";
import { shuffle } from "@shared/edge-case/daily";
import type { RoundResult } from "../game/session";
import { Confetti, CountUp } from "@core/components/Effects";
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
  const tier = tierInfo(result.tier);
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => nextRef.current?.focus(), []);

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
      {result.tier === "zero" && <Confetti />}
      <div className="reveal-card" data-tier={result.tier}>
        {result.tier === "zero" && <div className="zero-banner">ZERO-DAY!</div>}
        <TierTag tier={result.tier} big />
        <div className="reveal-answer">{result.answer ?? "—"}</div>
        <div className="reveal-points">
          +<CountUp value={result.points} />
        </div>
        <p className="muted">{tier.blurb}</p>
      </div>

      <h3>Rare answers you could have given</h3>
      <ul className="others">
        {others.map(row => (
          <li key={row.tier} className="other-row">
            <TierTag tier={row.tier} />
            <span className="other-answers">{row.names.join(", ")}</span>
          </li>
        ))}
      </ul>

      <button ref={nextRef} className="btn primary" onClick={onNext}>
        {isLast ? "See results" : "Next round"}
      </button>
    </section>
  );
}
