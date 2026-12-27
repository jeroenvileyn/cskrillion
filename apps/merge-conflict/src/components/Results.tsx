import { useEffect, useState } from "react";
import { Confetti, CountUp } from "@core/components/Effects";
import { recordDaily } from "@core/profile";
import { modeLabel } from "@shared/games";
import { MODE_KEYS, puzzleNumber, type Mode } from "@shared/merge-conflict/daily";
import { MAX_SCORE, score, squares as squaresOf } from "@shared/merge-conflict/play";
import { clock, loadDaily, MODE_TONE, rankFor, shareText, statusOf, type GameState } from "../session";
import { Replay } from "./Replay";
import "./results.css";

interface Props {
  game: GameState;
  onStart: (mode: Mode, daily: boolean) => void;
  onHome: () => void;
}

export function Results({ game, onStart, onHome }: Props) {
  const [copyStatus, setCopyStatus] = useState("");
  const { play, mode, day, daily } = game;
  const points = score(play);
  const squares = squaresOf(play);
  const label = modeLabel("merge-conflict", mode);
  const share = shareText(game);
  const next = daily ? MODE_KEYS.find(m => statusOf(loadDaily(m, day)) !== "done") : undefined;

  useEffect(() => {
    if (daily) recordDaily({ game: "merge-conflict", day, mode, points, squares, highlights: play.help === 0 ? 1 : 0 });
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
    <section className="mc-results" data-tone={MODE_TONE[mode]}>
      {play.help === 0 && <Confetti />}
      <div className="mc-results-main">
        <div>
          <p className="muted">{daily ? `Daily #${puzzleNumber(day)} · ${label}` : `Practice · ${label}`}</p>
          <p className="mc-score">
            <CountUp value={points} duration={900} />
            <small>/ {MAX_SCORE}</small>
          </p>
          <h1>{rankFor(points)}</h1>
          <dl>
            <div>
              <dt>Time</dt>
              <dd>{clock(game.elapsed)}</dd>
            </div>
            <div>
              <dt>Merges</dt>
              <dd>{play.moves.length}</dd>
            </div>
            <div>
              <dt>Help used</dt>
              <dd>{play.help || "none"}</dd>
            </div>
          </dl>
        </div>
        <figure>
          <Replay start={play.start} moves={play.moves} pace={650} />
          <figcaption>How you solved it</figcaption>
        </figure>
      </div>

      <div className="mc-results-actions">
        <button className="btn primary" onClick={copy}>
          Copy result
        </button>
        {next && (
          <button className="btn" onClick={() => onStart(next, true)}>
            Next: {modeLabel("merge-conflict", next)} →
          </button>
        )}
        <button className="btn ghost" onClick={() => onStart(mode, false)}>
          {daily ? "Practice" : "Another board"}
        </button>
        <button className="btn ghost" onClick={onHome}>
          Menu
        </button>
        <span className="muted" role="status">
          {copyStatus}
        </span>
      </div>
      <pre className="mc-share">{share}</pre>
    </section>
  );
}
