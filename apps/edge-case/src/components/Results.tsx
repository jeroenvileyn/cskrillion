import { useEffect, useState, type CSSProperties } from "react";
import { recordDaily } from "@core/profile";
import { suggestUrl } from "@shared/edge-case/suggest";
import { tierInfo } from "@shared/edge-case/tiers";
import { depthOf, LAYERS, prefersStill } from "../game/descent";
import { isComplete, MODES, puzzleNumber, rankFor, shareText, totalScore, type GameState } from "../game/session";
import { Bug } from "@core/components/Bug";
import { TierTag } from "./TierTag";
import "./results.css";

const COUNT_MS = 1600;

/** Counts up from zero while the drops in the banner play out. */
function useCountUp(target: number): number {
  const [value, setValue] = useState(() => (prefersStill() ? target : 0));
  useEffect(() => {
    if (prefersStill()) return;
    let start: number | null = null;
    let frame = requestAnimationFrame(function tick(now) {
      start ??= now;
      const t = Math.min((now - start) / COUNT_MS, 1);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

export function Results({ game, onHome }: { game: GameState; onHome: () => void }) {
  const [copyStatus, setCopyStatus] = useState("");

  const max = game.prompts.length * 100;
  const total = totalScore(game.results);
  const shownTotal = useCountUp(total);
  const label = MODES[game.mode].label;
  const best = game.results.reduce((a, b) => (b.points > a.points ? b : a));
  const ranked = game.daily && isComplete(game);
  const squares = game.results.map(r => tierInfo(r.tier).emoji).join("");
  const zeroDays = game.results.filter(r => r.tier === "zero").length;

  useEffect(() => {
    if (ranked) recordDaily({ game: "edge-case", day: game.day, mode: game.mode, points: total, squares, highlights: zeroDays });
  }, [ranked, game.day, game.mode, total, squares, zeroDays]);

  const share = shareText(game);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(share);
      setCopyStatus("Copied!");
    } catch {
      setCopyStatus("Copy failed. Select the text at the bottom instead.");
    }
  };

  return (
    <section className="screen">
      <div className="banner" data-tone={best.tier}>
        <div className="banner-head">
          <div>
            <p className="muted">{game.daily ? `Daily #${puzzleNumber(game.day)} · ${label}` : `Practice · ${label}`}</p>
            <div className="banner-score">
              <span className="sr-only">{total}</span>
              <span aria-hidden="true">{shownTotal}</span>
              <small>/ {max}</small>
            </div>
          </div>
          <div className="banner-side">
            <p className="banner-rank">{rankFor(total / max)}</p>
            {best.answer && (
              <p className="banner-best">
                <span>Deepest drop</span>
                <b>{best.answer}</b>
                <TierTag tier={best.tier} />
              </p>
            )}
          </div>
        </div>

        <div className="log" aria-hidden="true">
          <div className="log-band" data-tone="miss">
            Timeout
          </div>
          {LAYERS.map(layer => (
            <div key={layer.key} className="log-band" data-tone={layer.key}>
              {layer.name}
            </div>
          ))}
          <div className="log-drops">
            {game.results.map((r, i) => (
              <div
                key={i}
                className="log-drop"
                data-tone={r.tier}
                style={{ "--i": i, "--depth": depthOf(r.tier) } as CSSProperties}
              >
                <div className="log-thread" />
                <div className="log-bug">
                  <Bug />
                  <div className="log-label">
                    <b>{r.points}</b>
                    <span>{r.answer}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="banner-actions">
          <span className="squares" aria-hidden="true">
            {squares}
          </span>
          <span className="muted" role="status">
            {copyStatus}
          </span>
          <button className="btn ghost" onClick={onHome}>
            Back to menu
          </button>
          <button className="btn primary" onClick={copy}>
            Copy result
          </button>
        </div>
      </div>

      <h2>Round by round</h2>
      <ol className="rounds">
        {game.results.map((r, i) => {
          const prompt = game.prompts.find(p => p.id === r.promptId) ?? game.prompts[i];
          return (
            <li key={i} className="round-row" data-tone={r.tier}>
              <span className="round-no">{i + 1}</span>
              <span className="round-prompt">{prompt?.prompt}</span>
              <span className="round-answer">{r.answer ?? "No answer"}</span>
              {prompt && r.tier !== "zero" && (
                <span className="round-missed">
                  Zero-Day was <b>{prompt.tiers.zero.split("|")[0]}</b>
                </span>
              )}
              {prompt && r.rejected?.length ? (
                <div className="round-suggest">
                  <span>Not on the list:</span>
                  {r.rejected.map(a => (
                    <a
                      key={a}
                      className="suggest-link"
                      href={suggestUrl(prompt, a, game.daily ? game.day : undefined)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Suggest this answer on GitHub"
                    >
                      {a} <span aria-hidden="true">· suggest ↗</span>
                      <span className="sr-only"> (suggest this answer, opens GitHub)</span>
                    </a>
                  ))}
                </div>
              ) : null}
              <span className="round-points">
                +{r.points}
                <TierTag tier={r.tier} />
              </span>
            </li>
          );
        })}
      </ol>

      {game.results.some(r => r.rejected?.length) && (
        <p className="muted suggest-note">
          Think one of your answers should count? Suggest it: it opens a pre-filled GitHub issue, and good answers get added
          to the list for everyone.
        </p>
      )}

      <h2>Share</h2>
      <pre className="share">{share}</pre>
    </section>
  );
}
