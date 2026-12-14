import { useEffect, useState } from "react";
import type { AllTimeBoard, AllTimeEntry, DailyBoard, DailyEntry } from "../../shared/api";
import { puzzleNumber, todayKey } from "../../shared/daily";
import { GAMES, type GameId } from "../../shared/games";
import { ApiFailure, fetchAllTimeBoard, fetchDailyBoard } from "../api";
import { clientId } from "../profile";

type Range = "today" | "alltime";

interface Props {
  game: GameId;
  initialMode?: string;
  /** Compact = top 10 + your row, no tabs (used on the results screen). */
  compact?: boolean;
  /** Bump to refetch, e.g. after submitting a score. */
  refreshKey?: number;
  onBack?: () => void;
}

export function Leaderboard({ game, initialMode, compact = false, refreshKey = 0, onBack }: Props) {
  const info = GAMES[game];
  const [mode, setMode] = useState<string>(initialMode ?? info.modes[0]!.key);
  const [range, setRange] = useState<Range>("today");
  const [board, setBoard] = useState<DailyBoard | AllTimeBoard | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setError(null);
    const load = range === "today" ? fetchDailyBoard(game, mode, todayKey(), clientId()) : fetchAllTimeBoard(game, mode, clientId());
    load
      .then(b => live && setBoard(b))
      .catch(err => live && setError(err instanceof ApiFailure ? err.message : "Couldn't load the scoreboard."));
    return () => {
      live = false;
    };
  }, [game, mode, range, refreshKey]);

  const rows: (DailyEntry | AllTimeEntry)[] = board ? [...board.entries.slice(0, compact ? 10 : undefined)] : [];
  const you = board ? (board.you ?? (compact ? board.entries.slice(10).find(e => e.you) : undefined) ?? null) : null;
  const daily = board?.kind === "daily";

  return (
    <section className={compact ? "board compact" : "screen board"}>
      {!compact && (
        <>
          <h1>Scoreboard</h1>
          <div className="tabs" role="tablist" aria-label="Mode">
            {info.modes.map(m => (
              <button key={m.key} role="tab" aria-selected={mode === m.key} className={mode === m.key ? "tab active" : "tab"} data-theme={m.key} onClick={() => setMode(m.key)}>
                {m.label}
              </button>
            ))}
          </div>
          <div className="tabs small-tabs" role="tablist" aria-label="Period">
            <button role="tab" aria-selected={range === "today"} className={range === "today" ? "tab active" : "tab"} onClick={() => setRange("today")}>
              Today · #{puzzleNumber(info.launchDay)}
            </button>
            <button role="tab" aria-selected={range === "alltime"} className={range === "alltime" ? "tab active" : "tab"} onClick={() => setRange("alltime")}>
              All time
            </button>
          </div>
        </>
      )}

      {error && <p className="feedback bad">{error}</p>}
      {!error && !board && <p className="muted">Loading…</p>}
      {board && (
        <>
          <p className="muted small">
            {board.players === 0
              ? daily
                ? "Nobody has finished today's daily yet. Be the first."
                : "No scores yet."
              : `${board.players} ${board.players === 1 ? "player" : "players"}${daily ? " today" : ""}`}
          </p>
          {rows.length > 0 && (
            <table className="results board-table">
              <thead>
                <tr>
                  <th className="num">#</th>
                  <th>Player</th>
                  {daily ? <th className="hide-narrow">Rounds</th> : <th className="num hide-narrow">Games</th>}
                  {!daily && <th className="num hide-narrow">Best</th>}
                  <th className="num">Score</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((e, i) => (
                  <Row key={i} entry={e} daily={daily} />
                ))}
                {you && !rows.includes(you) && (
                  <>
                    <tr className="gap">
                      <td colSpan={5}>⋯</td>
                    </tr>
                    <Row entry={you} daily={daily} />
                  </>
                )}
              </tbody>
            </table>
          )}
        </>
      )}

      {onBack && (
        <button className="btn ghost small-btn" onClick={onBack}>
          Back
        </button>
      )}
    </section>
  );
}

function Row({ entry, daily }: { entry: DailyEntry | AllTimeEntry; daily: boolean }) {
  const medal = entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : entry.rank === 3 ? "🥉" : null;
  return (
    <tr className={entry.you ? "you" : undefined}>
      <td className="num">{medal ?? entry.rank}</td>
      <td className="player">
        {entry.nickname}
        {entry.you && <span className="you-tag">you</span>}
      </td>
      {daily ? (
        <td className="squares hide-narrow">{(entry as DailyEntry).squares}</td>
      ) : (
        <>
          <td className="num hide-narrow">{(entry as AllTimeEntry).games}</td>
          <td className="num hide-narrow">{(entry as AllTimeEntry).best}</td>
        </>
      )}
      <td className="num strong">{entry.points}</td>
    </tr>
  );
}
