import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Bug } from "@core/components/Bug";
import { NextDailyCountdown } from "@core/components/Effects";
import { createField, toneColor, type Field } from "@core/particles";
import { stats } from "@core/profile";
import { modeLabel } from "@shared/games";
import { tileLabel, type Move } from "@shared/merge-conflict/board";
import { MODE_KEYS, type Mode } from "@shared/merge-conflict/daily";
import { readBoard } from "@shared/merge-conflict/notation";
import { score, squares } from "@shared/merge-conflict/play";
import { clock, loadDaily, MODE_TONE, prefersStill, statusOf } from "../session";
import { Replay } from "./Replay";
import { Rules } from "./Rules";
import "./home.css";

const DAILY_LABEL = { new: "Play daily", started: "Continue daily", done: "View today's result" } as const;

const MODE_INFO: Record<Mode, { size: string; blurb: string }> = {
  hotfix: { size: "3 × 3", blurb: "Nine tiles, in and out. Good with a coffee." },
  feature: { size: "12 tiles", blurb: "Room to plan ahead, and room to get it wrong." },
  monorepo: { size: "4 × 4", blurb: "Up to sixteen tiles. One careless merge strands half the board." }
};

/** The example in the hero. Not one of the game's boards. */
const DEMO = readBoard("3 3 +2/. 8 x2");
const DEMO_MOVES: Move[] = [
  { from: 0, to: 1 },
  { from: 2, to: 1 },
  { from: 1, to: 4 },
  { from: 4, to: 5 }
];

interface Props {
  onStart: (mode: Mode, daily: boolean) => void;
}

export function Home({ onStart }: Props) {
  const s = stats("merge-conflict");
  const [tone, setTone] = useState("root");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bugRef = useRef<HTMLDivElement>(null);
  const field = useRef<Field | null>(null);

  useEffect(() => {
    if (prefersStill()) return;
    const f = createField(canvasRef.current!);
    field.current = f;
    let lastY = window.scrollY;
    const onScroll = () => {
      f.shift(window.scrollY - lastY);
      lastY = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      f.destroy();
      field.current = null;
    };
  }, []);

  useEffect(() => {
    field.current?.setColor(toneColor(tone));
  }, [tone]);

  const poke = () => {
    const box = bugRef.current!.getBoundingClientRect();
    field.current?.burst(box.left + box.width / 2, box.bottom - 30, toneColor(tone), 40);
  };

  return (
    <div className="mc-home" data-tone={tone}>
      <canvas ref={canvasRef} className="mc-field" aria-hidden="true" />

      <section className="mc-hero">
        <div className="mc-grid" aria-hidden="true" />
        <div className="mc-glow" aria-hidden="true" />
        <div ref={bugRef} className="mc-hang" aria-hidden="true" onClick={poke}>
          <div className="swing">
            <div className="thread" />
            <Bug />
          </div>
        </div>

        <div className="mc-intro">
          <div>
            <h1>
              Merge <em>conflict</em>
            </h1>
            <p className="mc-lead">
              Merge equal neighbours until one number is left. <b>Gaps never fill up, so where you merge matters as much as what.</b>
            </p>
          </div>
          <div className="mc-demo">
            <Replay start={DEMO} moves={DEMO_MOVES} />
          </div>
        </div>

        <div className="mc-modes">
          {MODE_KEYS.map(mode => (
            <ModeCard key={mode} mode={mode} onStart={onStart} onHover={() => setTone(MODE_TONE[mode])} onLeave={() => setTone("root")} />
          ))}
        </div>

        {s.games > 0 && (
          <div className="mc-stats" aria-label="Your stats">
            <Stat label="Streak" value={`${s.streak}${s.streak > 0 ? " 🔥" : ""}`} />
            <Stat label="Dailies" value={s.games} />
            <Stat label="Average" value={s.average} />
            <Stat label="No help" value={s.highlights} />
          </div>
        )}

        <p className="mc-next">
          Next daily in <NextDailyCountdown />
        </p>
      </section>

      <section className="mc-how">
        <h2>How it works</h2>
        <Rules />
      </section>
    </div>
  );
}

function ModeCard({ mode, onStart, onHover, onLeave }: { mode: Mode; onStart: Props["onStart"]; onHover: () => void; onLeave: () => void }) {
  const info = MODE_INFO[mode];
  const label = modeLabel("merge-conflict", mode);
  const daily = loadDaily(mode);
  const status = statusOf(daily);
  const { start } = daily.play;

  return (
    <div className="mc-mode" data-tone={MODE_TONE[mode]} onMouseEnter={onHover} onMouseLeave={onLeave} onFocus={onHover} onBlur={onLeave}>
      <div className="mc-mode-top">
        <div>
          <h2>{label}</h2>
          <span>{info.size}</span>
        </div>
        <div className="mc-mini" style={{ "--cols": start.cols } as CSSProperties} aria-hidden="true">
          {start.cells.map((t, i) => (
            <i key={i} className={t ? t.kind : "none"} title={t ? tileLabel(t) : undefined} />
          ))}
        </div>
      </div>
      <p>{info.blurb}</p>
      <div className="mc-mode-state">
        {status === "done" ? (
          <>
            <span aria-hidden="true">{squares(daily.play)}</span>
            <b>
              {score(daily.play)} pts · {clock(daily.elapsed)}
            </b>
          </>
        ) : status === "started" ? (
          <span>In progress · {clock(daily.elapsed)}</span>
        ) : (
          <span>Not played yet</span>
        )}
      </div>
      <div className="mc-mode-buttons">
        <button className="btn primary" aria-label={`${DAILY_LABEL[status]}: ${label}`} onClick={() => onStart(mode, true)}>
          {DAILY_LABEL[status]}
        </button>
        <button className="btn ghost" aria-label={`Practice: ${label}`} onClick={() => onStart(mode, false)}>
          Practice
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
