import { useEffect, useRef, useState } from "react";
import { Bug } from "@core/components/Bug";
import { NextDailyCountdown } from "@core/components/Effects";
import { createField, toneColor, type Field } from "@core/particles";
import { stats } from "@core/profile";
import { modeLabel } from "@shared/games";
import { packetId } from "@shared/firewall/packets";
import { score, squares } from "@shared/firewall/play";
import { MODE_KEYS, type Mode } from "@shared/firewall/rules";
import { clock, loadDaily, MODE_TONE, prefersStill, statusOf } from "../session";
import { Demo } from "./Demo";
import { Packet } from "./Packet";
import { Rules } from "./Rules";
import "./home.css";

const DAILY_LABEL = { new: "Play daily", started: "Continue daily", done: "View today's result" } as const;

const MODE_INFO: Record<Mode, { size: string; blurb: string; packets: number[] }> = {
  home: { size: "1 condition", blurb: "It has one opinion about packets. How hard can it be?", packets: [packetId([1, 0, 3])] },
  office: { size: "2 conditions", blurb: "Two policies, joined by “and” or “or”. Somebody in IT was very proud of this.", packets: [packetId([0, 1, 1]), packetId([2, 2, 5])] },
  bank: { size: "1 rule, 1 exception", blurb: "There's a rule. There's also a special case, and nobody documented it.", packets: [packetId([1, 1, 6]), packetId([1, 1, 7]), packetId([3, 3, 6])] }
};

interface Props {
  onStart: (mode: Mode, daily: boolean) => void;
}

export function Home({ onStart }: Props) {
  const s = stats("firewall");
  const [tone, setTone] = useState("fire");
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
    <div className="fw-home" data-tone={tone}>
      <canvas ref={canvasRef} className="fw-field" aria-hidden="true" />

      <section className="fw-hero">
        <div className="fw-grid" aria-hidden="true" />
        <div className="fw-glow" aria-hidden="true" />
        <div ref={bugRef} className="fw-hang" aria-hidden="true" onClick={poke}>
          <div className="swing">
            <div className="thread" />
            <Bug />
          </div>
        </div>

        <div className="fw-intro">
          <div>
            <h1>
              Fire<em>wall</em>
            </h1>
            <p className="fw-lead">
              It follows one secret rule and it won't say which. <b>Send it packets, see what gets blocked, and work out what it's thinking.</b>
            </p>
          </div>
          <Demo />
        </div>

        <div className="fw-modes">
          {MODE_KEYS.map(mode => (
            <ModeCard key={mode} mode={mode} onStart={onStart} onHover={() => setTone(MODE_TONE[mode])} onLeave={() => setTone("fire")} />
          ))}
        </div>

        {s.games > 0 && (
          <div className="fw-stats" aria-label="Your stats">
            <Stat label="Streak" value={`${s.streak}${s.streak > 0 ? " 🔥" : ""}`} />
            <Stat label="Dailies" value={s.games} />
            <Stat label="Average" value={s.average} />
            <Stat label="5 out of 5" value={s.highlights} />
          </div>
        )}

        <p className="fw-next">
          Next daily in <NextDailyCountdown />
        </p>
      </section>

      <section className="fw-how">
        <h2>How it works</h2>
        <Rules />
      </section>
    </div>
  );
}

function ModeCard({ mode, onStart, onHover, onLeave }: { mode: Mode; onStart: Props["onStart"]; onHover: () => void; onLeave: () => void }) {
  const info = MODE_INFO[mode];
  const label = modeLabel("firewall", mode);
  const daily = loadDaily(mode);
  const status = statusOf(daily);

  return (
    <div className="fw-mode" data-tone={MODE_TONE[mode]} onMouseEnter={onHover} onMouseLeave={onLeave} onFocus={onHover} onBlur={onLeave}>
      <div className="fw-mode-top">
        <div>
          <h2>{label}</h2>
          <span>{info.size}</span>
        </div>
        <div className="fw-crew" aria-hidden="true">
          {info.packets.map(id => (
            <Packet key={id} id={id} />
          ))}
        </div>
      </div>
      <p>{info.blurb}</p>
      <div className="fw-mode-state">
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
      <div className="fw-mode-buttons">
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
