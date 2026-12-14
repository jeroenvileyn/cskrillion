import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ApiFailure, scoreboardEnabled, submitScore } from "@core/api";
import { Leaderboard } from "@core/components/Leaderboard";
import { clientId, getNickname, getSubmission, recordDaily, saveSubmission } from "@core/profile";
import type { SubmitScoreResponse } from "@shared/api";
import { tierInfo } from "@shared/edge-case/tiers";
import { depthOf, LAYERS, prefersStill } from "../game/descent";
import { isComplete, MODES, puzzleNumber, rankFor, shareText, totalScore, type GameState } from "../game/session";
import { Bug } from "./Bug";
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

interface Props {
  game: GameState;
  onHome: () => void;
  onJoin: () => void;
  onLeaderboard: () => void;
}

type Submit =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "done"; result: SubmitScoreResponse }
  | { state: "error"; message: string; nicknameProblem: boolean };

export function Results({ game, onHome, onJoin, onLeaderboard }: Props) {
  const ref = { game: "edge-case" as const, day: game.day, mode: game.mode };
  const [copyStatus, setCopyStatus] = useState("");
  const [submit, setSubmit] = useState<Submit>(() => {
    const saved = game.daily ? getSubmission(ref) : null;
    return saved ? { state: "done", result: saved } : { state: "idle" };
  });
  const [refresh, setRefresh] = useState(0);
  const sentOnce = useRef(false);

  const max = game.prompts.length * 100;
  const total = totalScore(game.results);
  const shownTotal = useCountUp(total);
  const label = MODES[game.mode].label;
  const best = game.results.reduce((a, b) => (b.points > a.points ? b : a));
  const nickname = getNickname();
  const ranked = game.daily && isComplete(game);
  const squares = game.results.map(r => tierInfo(r.tier).emoji).join("");
  const zeroDays = game.results.filter(r => r.tier === "zero").length;

  useEffect(() => {
    if (ranked) recordDaily({ ...ref, points: total, squares, highlights: zeroDays });
  }, [ranked, total, squares, zeroDays]);

  const send = async () => {
    if (!nickname) return;
    setSubmit({ state: "sending" });
    try {
      const result = await submitScore({
        clientId: clientId(),
        nickname,
        game: "edge-case",
        mode: game.mode,
        day: game.day,
        answers: game.results.map(r => r.answer)
      });
      saveSubmission(ref, result, nickname);
      setSubmit({ state: "done", result });
      setRefresh(n => n + 1);
    } catch (err) {
      const e = err instanceof ApiFailure ? err : new ApiFailure("Couldn't submit your score.");
      setSubmit({ state: "error", message: e.message, nicknameProblem: e.code === "nickname_taken" || e.code === "nickname_invalid" });
    }
  };

  // Submit automatically once, the first time a finished daily is shown.
  useEffect(() => {
    if (!scoreboardEnabled || !ranked || !nickname || submit.state !== "idle" || sentOnce.current) return;
    sentOnce.current = true;
    void send();
  });

  const place = submit.state === "done" ? `#${submit.result.rank} of ${submit.result.players} today` : undefined;
  const share = shareText(game, place);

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

      {scoreboardEnabled && ranked && (
        <div className="submit-box">
          {!nickname && (
            <>
              <p>Add a nickname to put this score on today's scoreboard.</p>
              <button className="btn primary" onClick={onJoin}>
                Join the scoreboard
              </button>
            </>
          )}
          {nickname && submit.state === "sending" && <p className="muted">Submitting your score…</p>}
          {nickname && submit.state === "done" && (
            <p className="placing">
              <span className="placing-rank">#{submit.result.rank}</span> of {submit.result.players} today as <strong>{nickname}</strong>
              {submit.result.duplicate && <span className="muted small"> (your first run counts)</span>}
            </p>
          )}
          {nickname && submit.state === "error" && (
            <>
              <p className="feedback bad">{submit.message}</p>
              <div className="actions">
                {submit.nicknameProblem ? (
                  <button className="btn primary" onClick={onJoin}>
                    Pick another nickname
                  </button>
                ) : (
                  <button className="btn primary" onClick={send}>
                    Try again
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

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
              <span className="round-points">
                +{r.points}
                <TierTag tier={r.tier} />
              </span>
            </li>
          );
        })}
      </ol>

      <h2>Share</h2>
      <pre className="share">{share}</pre>

      {scoreboardEnabled && game.daily && (
        <>
          <h2>Today's top players · {label}</h2>
          <Leaderboard game="edge-case" initialMode={game.mode} compact refreshKey={refresh} />
          <button className="btn ghost small-btn" onClick={onLeaderboard}>
            Full scoreboard
          </button>
        </>
      )}
    </section>
  );
}
