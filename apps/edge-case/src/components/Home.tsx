import { TIERS } from "@shared/edge-case/tiers";
import { scoreboardEnabled } from "@core/api";
import { stats } from "@core/profile";
import { dailyStatus, loadDaily, MODES, totalScore, type Mode } from "../game/session";
import { tierInfo } from "@shared/edge-case/tiers";
import { NextDailyCountdown } from "@core/components/Effects";
import { TierTag } from "./TierTag";

const DAILY_LABEL = { new: "Play daily", started: "Continue daily", done: "View today's result" } as const;

interface Props {
  onStart: (mode: Mode, daily: boolean) => void;
  onLeaderboard: () => void;
}

export function Home({ onStart, onLeaderboard }: Props) {
  const s = stats("edge-case");

  return (
    <section className="screen">
      <h1>
        Find the <span className="accent">edge case</span>.
      </h1>
      <p className="lead">
        7 prompts. 25 seconds each. One accepted answer per prompt. The obvious answer barely scores: the rarer your
        answer, the more points it earns. New dailies every midnight, the same for everyone.
      </p>

      {s.games > 0 && (
        <div className="stats" aria-label="Your stats">
          <Stat label="Streak" value={`${s.streak}${s.streak > 0 ? " 🔥" : ""}`} hint={s.playedToday || s.streak === 0 ? undefined : "play today to keep it"} />
          <Stat label="Best streak" value={s.bestStreak} />
          <Stat label="Dailies" value={s.games} />
          <Stat label="Average" value={s.average} />
          <Stat label="Best" value={s.best} />
          <Stat label="Zero-Days" value={s.highlights} />
        </div>
      )}

      <div className="mode-grid">
        {(Object.keys(MODES) as Mode[]).map(mode => {
          const status = dailyStatus(mode);
          const results = status === "done" ? loadDaily(mode) : null;
          return (
            <div key={mode} className="mode-card" data-theme={mode}>
              <h3>{MODES[mode].label}</h3>
              {results ? (
                <p className="done-line">
                  <span className="squares">{results.map(r => tierInfo(r.tier).emoji).join("")}</span>
                  <span className="mono strong">{totalScore(results)}</span>
                </p>
              ) : (
                <p className="done-line muted small">{status === "started" ? "In progress" : "Not played today"}</p>
              )}
              <button className={status === "done" ? "btn ghost" : "btn primary"} onClick={() => onStart(mode, true)}>
                {DAILY_LABEL[status]}
              </button>
              <button className="btn ghost" onClick={() => onStart(mode, false)}>
                Practice (random)
              </button>
            </div>
          );
        })}
      </div>

      <p className="next-daily muted small">
        Next daily in <NextDailyCountdown />
        {scoreboardEnabled && (
          <>
            {" · "}
            <button className="link" onClick={onLeaderboard}>
              View the scoreboard
            </button>
          </>
        )}
      </p>

      <h2>Rarity tiers</h2>
      <ul className="legend">
        {TIERS.map(t => (
          <li key={t.key}>
            <TierTag tier={t.key as Exclude<typeof t.key, "miss">} />
            <span className="legend-pts">{t.points} pts</span>
            <span className="legend-blurb">{t.blurb}</span>
          </li>
        ))}
      </ul>
      <p className="muted small">
        Wrong answers cost nothing, so keep trying until the timer runs out. Small typos are forgiven. Only your first
        run of each daily counts for the scoreboard; practice games never do.
      </p>
    </section>
  );
}

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}
