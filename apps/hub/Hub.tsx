// The arcade's front page: one card per game, with today's progress and your streak.
import type { ReactNode } from "react";
import { NextDailyCountdown } from "@core/components/Effects";
import { dailyRecords, getNickname, stats } from "@core/profile";
import { puzzleNumber, todayKey } from "@shared/daily";
import { GAME_IDS, GAMES, modeLabel, type GameId } from "@shared/games";

const LOGO: Record<GameId, ReactNode> = {
  "edge-case": (
    <>
      &gt;_ edge<span className="accent">case</span>
    </>
  ),
  "spot-the-bug": (
    <>
      spot<span className="accent">_the_</span>bug
    </>
  )
};

export function Hub() {
  const today = todayKey();
  const all = stats();
  const nickname = getNickname();

  return (
    <>
      <header className="topbar">
        <span className="logo">
          ~/<span className="accent">games</span>
        </span>
        <nav className="topnav">
          {all.streak > 0 && (
            <span className="streak" title={`${all.streak}-day streak across all games`}>
              🔥 {all.streak}
            </span>
          )}
          {nickname && <span className="nick-chip static">@{nickname}</span>}
        </nav>
      </header>
      <main className="hub">
        <h1>
          Daily games for <span className="accent">hackers</span> and <span className="accent">engineers</span>
        </h1>
        <p className="lead">
          New puzzles every day, the same for everyone. Play one to keep your streak alive. Next daily in <NextDailyCountdown />
        </p>

        <div className="game-grid">
          {GAME_IDS.map(id => {
            const game = GAMES[id];
            const todays = dailyRecords(id).filter(r => r.day === today);
            const s = stats(id);
            return (
              <a key={id} className="game-card" href={`./${game.path}`} data-game={id}>
                <span className="game-logo">{LOGO[id]}</span>
                <span className="game-day muted small">Daily #{puzzleNumber(game.launchDay, today)}</span>
                <span className="game-tagline">{game.tagline}</span>
                <span className="game-today">
                  {todays.length === 0 ? (
                    <span className="muted small">Not played today</span>
                  ) : (
                    todays.map(r => (
                      <span key={r.mode} className="today-row small">
                        ✓ {modeLabel(id, r.mode)} <span className="mono">{r.squares}</span> <strong>{r.points}</strong>
                      </span>
                    ))
                  )}
                </span>
                {s.games > 0 && (
                  <span className="muted small">
                    {s.games} played · best {s.best}/{game.maxScore}
                  </span>
                )}
                <span className="btn primary game-play">{todays.length ? "Play again" : "Play"}</span>
              </a>
            );
          })}
        </div>

        {all.games > 0 && (
          <p className="muted small hub-foot">
            {all.games} {all.games === 1 ? "daily" : "dailies"} finished · longest streak {all.bestStreak} {all.bestStreak === 1 ? "day" : "days"}
          </p>
        )}
      </main>
    </>
  );
}
