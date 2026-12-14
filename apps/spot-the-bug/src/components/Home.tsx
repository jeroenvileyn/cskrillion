import { NextDailyCountdown } from "@core/components/Effects";
import { scoreboardEnabled } from "@core/api";
import { stats } from "@core/profile";
import { MAX_TRIES, MODE_KEYS, ROUND_SECONDS, ROUNDS, TRY_POINTS, type Mode } from "@shared/spot-the-bug/daily";
import { SQUARES } from "@shared/spot-the-bug/scoring";
import { dailyStatus, newGame, totalScore } from "../session";

const MODE_INFO: Record<Mode, { label: string; blurb: string }> = {
  security: { label: "Security", blurb: "Injection, overflows, broken auth, leaky crypto. Every bug has a CWE." },
  logic: { label: "Logic", blurb: "Off-by-ones, async traps, floating point and language gotchas." },
  mixed: { label: "Mixed", blurb: "Three security bugs and two logic bugs." }
};

interface Props {
  onStart: (mode: Mode, daily: boolean) => void;
  onLeaderboard: () => void;
}

export function Home({ onStart, onLeaderboard }: Props) {
  const s = stats("spot-the-bug");
  return (
    <section className="screen">
      <h1>
        Spot the <span className="accent">Bug</span>
      </h1>
      <p className="lead">
        {ROUNDS} short snippets, one bug each. Tap the broken line. You get {MAX_TRIES} tries and {ROUND_SECONDS} seconds per snippet,
        and the fewer tries you need, the more you score.
      </p>

      {s.games > 0 && (
        <div className="stats">
          <Stat label="Played" value={s.games} />
          <Stat label="Average" value={s.average} />
          <Stat label="Best" value={s.best} />
          <Stat label="First-try finds" value={s.highlights} />
        </div>
      )}

      <div className="mode-grid">
        {MODE_KEYS.map(mode => {
          const status = dailyStatus(mode);
          return (
            <div key={mode} className="mode-card" data-theme={mode}>
              <h3>{MODE_INFO[mode].label}</h3>
              <p className="muted small">{MODE_INFO[mode].blurb}</p>
              {status === "done" && <p className="done-line">✓ Today: {totalScore(newGame(mode, true))} pts</p>}
              {status === "started" && <p className="done-line muted">In progress</p>}
              <div className="actions">
                <button className="btn primary" onClick={() => onStart(mode, true)}>
                  {status === "done" ? "View daily" : status === "started" ? "Resume daily" : "Play daily"}
                </button>
                <button className="btn ghost" onClick={() => onStart(mode, false)}>
                  Practice
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <p className="muted small next-daily">
        Next daily in <NextDailyCountdown />
        {scoreboardEnabled && (
          <>
            {" · "}
            <button className="link" onClick={onLeaderboard}>
              Scoreboard
            </button>
          </>
        )}
      </p>

      <h2>Scoring</h2>
      <ul className="legend">
        {TRY_POINTS.map((pts, i) => (
          <li key={i}>
            <span>
              {SQUARES[(i + 1) as 1 | 2 | 3]} {i === 0 ? "First try" : i === 1 ? "Second try" : "Third try"}
            </span>
            <span className="legend-pts">{pts} pts</span>
            <span className="legend-blurb" />
          </li>
        ))}
        <li>
          <span>{SQUARES[0]} Missed</span>
          <span className="legend-pts">0 pts</span>
          <span className="legend-blurb">Out of tries or out of time</span>
        </li>
      </ul>
      <p className="muted small">The daily is the same for everyone and can be played once. Practice picks random snippets.</p>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
