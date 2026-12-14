import { useEffect, useRef, useState } from "react";
import type { SubmitScoreResponse } from "@shared/api";
import { ApiFailure, scoreboardEnabled, submitScore } from "@core/api";
import { clientId, getNickname, getSubmission, recordDaily, saveSubmission } from "@core/profile";
import { isComplete, MODES, puzzleNumber, rankFor, shareText, totalScore, type GameState } from "../game/session";
import { tierInfo } from "@shared/edge-case/tiers";
import { Confetti, CountUp } from "@core/components/Effects";
import { Leaderboard } from "@core/components/Leaderboard";
import { TierTag } from "./TierTag";

interface Props {
  game: GameState;
  onHome: () => void;
  onJoin: () => void;
  onLeaderboard: () => void;
}

type Submit =
  | { state: "idle" | "sending" }
  | { state: "done"; result: SubmitScoreResponse }
  | { state: "error"; message: string; nicknameProblem: boolean };

export function Results({ game, onHome, onJoin, onLeaderboard }: Props) {
  const [copyStatus, setCopyStatus] = useState("");
  const [submit, setSubmit] = useState<Submit>(() => {
    const saved = game.daily ? getSubmission({ game: "edge-case", day: game.day, mode: game.mode }) : null;
    return saved ? { state: "done", result: saved } : { state: "idle" };
  });
  const [refresh, setRefresh] = useState(0);
  const sentOnce = useRef(false);

  const max = game.prompts.length * 100;
  const total = totalScore(game.results);
  const label = MODES[game.mode].label;
  const nickname = getNickname();
  const ranked = game.daily && isComplete(game);
  const zeroDays = game.results.filter(r => r.tier === "zero").length;

  useEffect(() => {
    if (ranked) {
      recordDaily({
        game: "edge-case",
        day: game.day,
        mode: game.mode,
        points: total,
        squares: game.results.map(r => tierInfo(r.tier).emoji).join(""),
        highlights: zeroDays
      });
    }
  }, [game, ranked, total, zeroDays]);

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
      saveSubmission({ game: "edge-case", day: game.day, mode: game.mode }, result, nickname);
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
      setCopyStatus("Copy failed. Select the text above instead.");
    }
  };

  return (
    <section className="screen">
      {ranked && total / max >= 0.7 && <Confetti />}
      <p className="muted">{game.daily ? `Daily #${puzzleNumber(game.day)} · ${label}` : `Practice · ${label}`}</p>
      <div className="score-line">
        <span className="score">
          <CountUp value={total} duration={1000} />
        </span>
        <span className="muted">/ {max}</span>
      </div>
      <p className="rank">
        {rankFor(total / max)}
        {zeroDays > 0 && <span className="zero-count"> · {zeroDays} Zero-Day{zeroDays > 1 ? "s" : ""} found</span>}
      </p>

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
              <span className="placing-rank">#{submit.result.rank}</span> of {submit.result.players} today as{" "}
              <strong>{nickname}</strong>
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

      <table className="results">
        <thead>
          <tr>
            <th>#</th>
            <th>Prompt</th>
            <th>Your answer</th>
            <th>Tier</th>
            <th>Pts</th>
          </tr>
        </thead>
        <tbody>
          {game.results.map((r, i) => {
            const prompt = game.prompts.find(p => p.id === r.promptId) ?? game.prompts[i];
            return (
              <tr key={i}>
                <td className="num">{i + 1}</td>
                <td className="prompt-cell">{prompt?.prompt}</td>
                <td>{r.answer ?? "—"}</td>
                <td>
                  <TierTag tier={r.tier} />
                </td>
                <td className="num">{r.points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <pre className="share">{share}</pre>
      <div className="actions">
        <button className="btn primary" onClick={copy}>
          Copy result
        </button>
        <button className="btn ghost" onClick={onHome}>
          Back to menu
        </button>
        <span className="muted">{copyStatus}</span>
      </div>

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
