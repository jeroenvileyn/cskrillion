import { TIERS } from "../../shared/tiers";
import { dailyStatus, MODES, type Mode } from "../game/session";
import { TierTag } from "./TierTag";

const DAILY_LABEL = { new: "Play daily", started: "Continue daily", done: "View today's result" } as const;

export function Home({ onStart }: { onStart: (mode: Mode, daily: boolean) => void }) {
  return (
    <section className="screen">
      <h1>
        Find the <span className="accent">edge case</span>.
      </h1>
      <p className="lead">
        7 prompts. 25 seconds each. One accepted answer per prompt. The obvious answer barely scores: the rarer your
        answer, the more points it earns.
      </p>

      <div className="mode-grid">
        {(Object.keys(MODES) as Mode[]).map(mode => (
          <div key={mode} className="mode-card" data-theme={mode}>
            <h3>{MODES[mode].label}</h3>
            <button className="btn primary" onClick={() => onStart(mode, true)}>
              {DAILY_LABEL[dailyStatus(mode)]}
            </button>
            <button className="btn ghost" onClick={() => onStart(mode, false)}>
              Practice (random)
            </button>
          </div>
        ))}
      </div>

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
        Wrong answers cost nothing, so keep trying until the timer runs out. Small typos are forgiven.
      </p>
    </section>
  );
}
