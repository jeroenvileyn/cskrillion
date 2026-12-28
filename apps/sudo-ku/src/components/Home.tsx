import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Bug } from "@core/components/Bug";
import { NextDailyCountdown } from "@core/components/Effects";
import { createField, toneColor, type Field } from "@core/particles";
import { stats } from "@core/profile";
import { modeLabel } from "@shared/games";
import { MODE_KEYS, type Mode } from "@shared/sudo-ku/daily";
import { clueMarks, full } from "@shared/sudo-ku/grid";
import { score, squares } from "@shared/sudo-ku/play";
import { clock, loadDaily, MODE_TONE, prefersStill, statusOf } from "../session";
import { Demo } from "./Demo";
import { Rules } from "./Rules";
import "./home.css";

const DAILY_LABEL = { new: "Play daily", started: "Continue daily", done: "View today's result" } as const;

const MODE_INFO: Record<Mode, { size: string; blurb: string }> = {
  guest: { size: "4 × 4, digits 0–3", blurb: "Two switches per cell. The quickest way to get the idea." },
  user: { size: "8 × 8, digits 0–7", blurb: "The full rwx. Plenty of clues, though many only tell you half." },
  root: { size: "8 × 8, digits 0–7", blurb: "Hardly any digits to start with. Count your switches." }
};

interface Props {
  onStart: (mode: Mode, daily: boolean) => void;
}

export function Home({ onStart }: Props) {
  const s = stats("sudo-ku");
  const [tone, setTone] = useState("sudo");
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
    <div className="sk-home" data-tone={tone}>
      <canvas ref={canvasRef} className="sk-field" aria-hidden="true" />

      <section className="sk-hero">
        <div className="sk-dots" aria-hidden="true" />
        <div className="sk-glow" aria-hidden="true" />
        <div ref={bugRef} className="sk-hang" aria-hidden="true" onClick={poke}>
          <div className="swing">
            <div className="thread" />
            <Bug />
          </div>
        </div>

        <div className="sk-intro">
          <div>
            <h1>
              <em>Sudo</em> ku
            </h1>
            <p className="sk-lead">
              A sudoku where every digit is a set of file permissions. <b>Some clues only tell you half: this cell can be read, but nobody says what else.</b>
            </p>
          </div>
          <Demo />
        </div>

        <div className="sk-modes">
          {MODE_KEYS.map(mode => (
            <ModeCard key={mode} mode={mode} onStart={onStart} onHover={() => setTone(MODE_TONE[mode])} onLeave={() => setTone("sudo")} />
          ))}
        </div>

        {s.games > 0 && (
          <div className="sk-stats" aria-label="Your stats">
            <Stat label="Streak" value={`${s.streak}${s.streak > 0 ? " 🔥" : ""}`} />
            <Stat label="Dailies" value={s.games} />
            <Stat label="Average" value={s.average} />
            <Stat label="No help" value={s.highlights} />
          </div>
        )}

        <p className="sk-next">
          Next daily in <NextDailyCountdown />
        </p>
      </section>

      <section className="sk-how">
        <h2>How it works</h2>
        <Rules />
      </section>
    </div>
  );
}

function ModeCard({ mode, onStart, onHover, onLeave }: { mode: Mode; onStart: Props["onStart"]; onHover: () => void; onLeave: () => void }) {
  const info = MODE_INFO[mode];
  const label = modeLabel("sudo-ku", mode);
  const daily = loadDaily(mode);
  const status = statusOf(daily);
  const { puzzle } = daily.play;
  const start = clueMarks(puzzle);

  return (
    <div className="sk-mode" data-tone={MODE_TONE[mode]} onMouseEnter={onHover} onMouseLeave={onLeave} onFocus={onHover} onBlur={onLeave}>
      <div className="sk-mode-top">
        <div>
          <h2>{label}</h2>
          <span>{info.size}</span>
        </div>
        <div className="sk-mini" style={{ "--n": puzzle.size.n } as CSSProperties} aria-hidden="true">
          {start.known.map((k, i) => (
            <i key={i} className={k === full(puzzle.size) ? "whole" : k ? "half" : undefined} />
          ))}
        </div>
      </div>
      <p>{info.blurb}</p>
      <div className="sk-mode-state">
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
      <div className="sk-mode-buttons">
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
