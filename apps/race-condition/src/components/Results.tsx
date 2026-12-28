import { useEffect, useState } from "react";
import { Confetti, CountUp } from "@core/components/Effects";
import { recordDaily } from "@core/profile";
import { modeLabel } from "@shared/games";
import { MODE_KEYS, puzzleNumber, type Mode } from "@shared/race-condition/daily";
import { MAX_SCORE, score, squares as squaresOf } from "@shared/race-condition/play";
import { switches } from "@shared/race-condition/rules";
import { par } from "@shared/race-condition/solver";
import { clock, loadDaily, MODE_TONE, rankFor, shareText, statusOf, type GameState } from "../session";
import { Replay } from "./Replay";
import "./results.css";

interface Props {
  game: GameState;
  onStart: (mode: Mode, daily: boolean) => void;
  onRematch: () => void;
  onHome: () => void;
}

export function Results({ game, onStart, onRematch, onHome }: Props) {
  const [copyStatus, setCopyStatus] = useState("");
  const { play, mode, day, daily, rematch } = game;
  const first = rematch ?? game;
  const points = score(first.play);
  const squares = squaresOf(first.play);
  const label = modeLabel("race-condition", mode);
  const share = shareText(first);
  const next = first.daily ? MODE_KEYS.find(m => statusOf(loadDaily(m, day)) !== "done") : undefined;
  const mine = switches(play.order);
  /** Undefined until it's been solved without hints. */
  const best = first.best;
  const least = par(play.puzzle);

  useEffect(() => {
    if (daily) recordDaily({ game: "race-condition", day, mode, points, squares, highlights: play.help === 0 ? 1 : 0 });
  }, [daily, day, mode, points, squares, play.help]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(share);
      setCopyStatus("Copied!");
    } catch {
      setCopyStatus("Copy failed. Select the text below instead.");
    }
  };

  return (
    <section className="rc-results" data-tone={MODE_TONE[mode]}>
      {(rematch ? game.best === least : play.help === 0) && <Confetti />}
      <div className="rc-results-main">
        <div>
          <p className="muted">
            {first.daily ? `Daily #${puzzleNumber(day)}` : "Practice"} · {label}
            {rematch && " · rematch"}
          </p>
          <p className="rc-score">
            <CountUp value={rematch ? mine : points} duration={900} />
            <small>{rematch ? (mine === 1 ? "switch" : "switches") : `/ ${MAX_SCORE}`}</small>
          </p>
          <h1>{!rematch ? rankFor(points) : play.help > 0 ? "Hints don't count here." : mine === least ? "It can't be done with fewer." : `Possible in ${least}.`}</h1>
          <dl>
            <div>
              <dt>Time</dt>
              <dd>{clock(game.elapsed)}</dd>
            </div>
            <div>
              <dt>Hints</dt>
              <dd>{play.help || "none"}</dd>
            </div>
            <div>
              <dt>{rematch ? "Your best" : "Switches"}</dt>
              <dd>
                {(rematch ? best : mine) ?? "none yet"} {best === least && <span title="Fewest possible">👑</span>}
              </dd>
            </div>
          </dl>
          {best !== least && (
            <p className="rc-challenge">
              {best === undefined ? "Hints show the shortest way, so they don't earn the crown." : `You passed the turn to another thread ${best} times.`}{" "}
              <b>Can you do it in {least}, without hints?</b>
              <button className="btn" onClick={onRematch}>
                Try for {least}
              </button>
            </p>
          )}
        </div>
        <figure>
          <Replay puzzle={play.puzzle} order={play.order} pace={420} trace />
          <figcaption>Your schedule</figcaption>
        </figure>
      </div>

      <div className="rc-results-actions">
        <button className="btn primary" onClick={copy}>
          Copy result
        </button>
        {next && (
          <button className="btn" onClick={() => onStart(next, true)}>
            Next: {modeLabel("race-condition", next)} →
          </button>
        )}
        <button className="btn ghost" onClick={() => onStart(mode, false)}>
          {first.daily ? "Practice" : "Another puzzle"}
        </button>
        <button className="btn ghost" onClick={onHome}>
          Menu
        </button>
        <span className="muted" role="status">
          {copyStatus}
        </span>
      </div>
      <pre className="rc-share">{share}</pre>
    </section>
  );
}
