import { useEffect, useRef, useState } from "react";
import { ApiFailure, scoreboardEnabled, submitScore } from "@core/api";
import { Confetti, CountUp } from "@core/components/Effects";
import { Leaderboard } from "@core/components/Leaderboard";
import { clientId, getNickname, getSubmission, recordDaily, saveSubmission } from "@core/profile";
import type { SubmitScoreResponse } from "@shared/api";
import { modeLabel } from "@shared/games";
import { puzzleNumber } from "@shared/spot-the-bug/daily";
import { isComplete, rankFor, scored, shareText, totalScore, type GameState } from "../session";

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
  const ref = { game: "spot-the-bug" as const, day: game.day, mode: game.mode };
  const [copyStatus, setCopyStatus] = useState("");
  const [submit, setSubmit] = useState<Submit>(() => {
    const saved = game.daily ? getSubmission(ref) : null;
    return saved ? { state: "done", result: saved } : { state: "idle" };
  });
  const [refresh, setRefresh] = useState(0);
  const sentOnce = useRef(false);

  const rounds = scored(game);
  const max = game.snippets.length * 100;
  const total = totalScore(game);
  const label = modeLabel("spot-the-bug", game.mode);
  const nickname = getNickname();
  const ranked = game.daily && isComplete(game);
  const firstTry = rounds.filter(r => r.tries === 1).length;
  const squares = rounds.map(r => r.square).join("");

  useEffect(() => {
    if (ranked) recordDaily({ ...ref, points: total, squares, highlights: firstTry });
  }, [ranked, total, squares, firstTry]);

  const send = async () => {
    if (!nickname) return;
    setSubmit({ state: "sending" });
    try {
      const result = await submitScore({
        clientId: clientId(),
        nickname,
        game: "spot-the-bug",
        mode: game.mode,
        day: game.day,
        answers: game.rounds.map(r => r.clicks)
      });
      saveSubmission(ref, result, nickname);
      setSubmit({ state: "done", result });
      setRefresh(n => n + 1);
    } catch (err) {
      const e = err instanceof ApiFailure ? err : new ApiFailure("Couldn't submit your score.");
      setSubmit({ state: "error", message: e.message, nicknameProblem: e.code === "nickname_taken" || e.code === "nickname_invalid" });
    }
  };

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
        {firstTry > 0 && <span className="zero-count"> · {firstTry} found first try</span>}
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

      <table className="results">
        <thead>
          <tr>
            <th>#</th>
            <th>Snippet</th>
            <th className="hide-narrow">Bug</th>
            <th></th>
            <th>Pts</th>
          </tr>
        </thead>
        <tbody>
          {rounds.map((r, i) => {
            const s = game.snippets[i]!;
            return (
              <tr key={s.id}>
                <td className="num">{i + 1}</td>
                <td className="prompt-cell">{s.title}</td>
                <td className="hide-narrow muted small">{s.cwe ?? "logic"}</td>
                <td>{r.square}</td>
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
          <Leaderboard game="spot-the-bug" initialMode={game.mode} compact refreshKey={refresh} />
          <button className="btn ghost small-btn" onClick={onLeaderboard}>
            Full scoreboard
          </button>
        </>
      )}
    </section>
  );
}
