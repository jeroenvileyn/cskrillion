import { useEffect, useRef, useState } from "react";
import { Bug } from "@core/components/Bug";
import { NextDailyCountdown } from "@core/components/Effects";
import { createField, toneColor, type Field } from "@core/particles";
import { stats } from "@core/profile";
import { modeLabel } from "@shared/games";
import { MODE_KEYS, type Mode } from "@shared/race-condition/daily";
import { readPuzzle } from "@shared/race-condition/notation";
import { score, squares } from "@shared/race-condition/play";
import { clock, loadDaily, MODE_TONE, prefersStill, statusOf } from "../session";
import { Daemon } from "./Daemon";
import { Replay } from "./Replay";
import { Rules } from "./Rules";
import "./home.css";

const DAILY_LABEL = { new: "Play daily", started: "Continue daily", done: "View today's result" } as const;

const MODE_INFO: Record<Mode, { size: string; blurb: string }> = {
  fork: { size: "2 threads", blurb: "Two programs that only work if they get in each other's way." },
  pool: { size: "3 threads", blurb: "Everyone needs a bump from somebody. Work out who, and when." },
  mutex: { size: "3 threads, 1 lock", blurb: "Somebody has to hold the gate open, and they have places to be too." }
};

/** The example in the hero. Not one of the game's puzzles. */
const DEMO = readPuzzle("#.../.a.b/.B.#/A... UURR URUR");
const DEMO_ORDER = [0, 0, 0, 1, 1, 1, 0, 1];

interface Props {
  onStart: (mode: Mode, daily: boolean) => void;
}

export function Home({ onStart }: Props) {
  const s = stats("race-condition");
  const [tone, setTone] = useState("race");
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
    <div className="rc-home" data-tone={tone}>
      <canvas ref={canvasRef} className="rc-field" aria-hidden="true" />

      <section className="rc-hero">
        <div className="rc-grid" aria-hidden="true" />
        <div className="rc-glow" aria-hidden="true" />
        <div ref={bugRef} className="rc-hang" aria-hidden="true" onClick={poke}>
          <div className="swing">
            <div className="thread" />
            <Bug />
          </div>
        </div>

        <div className="rc-intro">
          <div>
            <h1>
              Race <em>condition</em>
            </h1>
            <p className="rc-lead">
              Every thread runs its own fixed program. <b>You only decide whose turn it is, so make them bump into each other at just the right moment.</b>
            </p>
          </div>
          <div className="rc-demo">
            <Replay puzzle={DEMO} order={DEMO_ORDER} trace />
          </div>
        </div>

        <div className="rc-modes">
          {MODE_KEYS.map(mode => (
            <ModeCard key={mode} mode={mode} onStart={onStart} onHover={() => setTone(MODE_TONE[mode])} onLeave={() => setTone("race")} />
          ))}
        </div>

        {s.games > 0 && (
          <div className="rc-stats" aria-label="Your stats">
            <Stat label="Streak" value={`${s.streak}${s.streak > 0 ? " 🔥" : ""}`} />
            <Stat label="Dailies" value={s.games} />
            <Stat label="Average" value={s.average} />
            <Stat label="No help" value={s.highlights} />
          </div>
        )}

        <p className="rc-next">
          Next daily in <NextDailyCountdown />
        </p>
      </section>

      <section className="rc-how">
        <h2>How it works</h2>
        <Rules />
      </section>
    </div>
  );
}

function ModeCard({ mode, onStart, onHover, onLeave }: { mode: Mode; onStart: Props["onStart"]; onHover: () => void; onLeave: () => void }) {
  const info = MODE_INFO[mode];
  const label = modeLabel("race-condition", mode);
  const daily = loadDaily(mode);
  const status = statusOf(daily);
  const { threads, gates } = daily.play.puzzle;

  return (
    <div className="rc-mode" data-tone={MODE_TONE[mode]} onMouseEnter={onHover} onMouseLeave={onLeave} onFocus={onHover} onBlur={onLeave}>
      <div className="rc-mode-top">
        <div>
          <h2>{label}</h2>
          <span>{info.size}</span>
        </div>
        <div className="rc-crew" aria-hidden="true">
          {threads.map((t, i) => (
            <Daemon key={i} thread={i} facing={t.program[0]} />
          ))}
          {gates.length > 0 && <i />}
        </div>
      </div>
      <p>{info.blurb}</p>
      <div className="rc-mode-state">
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
      <div className="rc-mode-buttons">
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
