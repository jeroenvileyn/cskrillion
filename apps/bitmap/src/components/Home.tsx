import { useEffect, useRef, useState } from "react";
import { NextDailyCountdown } from "@core/components/Effects";
import { createField, toneColor, type Field } from "@core/particles";
import { stats } from "@core/profile";
import { clock, prefersStill } from "@core/session";
import { modeLabel } from "@shared/games";
import { helpScore, helpSquares } from "@shared/help";
import { MODE_KEYS, PICTURES, SIZES, type Mode } from "@shared/bitmap/daily";
import type { Picture } from "@shared/bitmap/types";
import { gallery, loadDaily, statusOf } from "../session";
import { Demo } from "./Demo";
import { Pixels } from "./Pixels";
import { PixelText } from "./PixelText";
import { Rules } from "./Rules";
import "./home.css";

const DAILY_LABEL = { new: "Play daily", started: "Continue daily", done: "See your picture" } as const;

const BLURB: Record<Mode, string> = {
  icon: "Twenty-five squares. Over before your build is.",
  sprite: "The classic size. Enough room for a face, a fin or a fuse.",
  poster: "The big one. Take your time; it's nicest on a larger screen."
};

interface Props {
  onStart: (mode: Mode, daily: boolean) => void;
}

export function Home({ onStart }: Props) {
  const s = stats("bitmap");
  const solved = gallery();
  const total = MODE_KEYS.reduce((n, m) => n + PICTURES[m].length, 0);
  const found = MODE_KEYS.reduce((n, m) => n + PICTURES[m].filter(p => solved.has(p.id)).length, 0);
  const [tone, setTone] = useState<Mode>("sprite");
  const [viewing, setViewing] = useState<Picture | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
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

  const view = (picture: Picture) => {
    setViewing(picture);
    viewer.current?.showModal();
  };

  return (
    <div className="bm-home" data-tone={tone}>
      <canvas ref={canvasRef} className="bm-field" aria-hidden="true" />

      <section className="bm-hero">
        <div className="bm-grid" aria-hidden="true" />
        <div className="bm-glow" aria-hidden="true" />

        <div className="bm-intro">
          <div>
            <h1>
              <span className="sr-only">Bitmap</span>
              <PixelText text="Bit" />
              <em>
                <PixelText text="map" />
              </em>
            </h1>
            <p className="bm-lead">
              The numbers tell you which squares to fill. <b>Get them all and a piece of pixel art lights up.</b> Pure logic, never a guess.
            </p>
          </div>
          <div className="bm-demo">
            <Demo />
          </div>
        </div>

        <div className="bm-modes">
          {MODE_KEYS.map(mode => (
            <ModeCard key={mode} mode={mode} onStart={onStart} onHover={() => setTone(mode)} onLeave={() => setTone("sprite")} />
          ))}
        </div>

        {s.games > 0 && (
          <div className="bm-stats" aria-label="Your stats">
            <Stat label="Streak" value={`${s.streak}${s.streak > 0 ? " 🔥" : ""}`} />
            <Stat label="Dailies" value={s.games} />
            <Stat label="Average" value={s.average} />
            <Stat label="No hints" value={s.highlights} />
          </div>
        )}
        <p className="bm-next">
          Next daily in <NextDailyCountdown />
        </p>
      </section>

      <section className="bm-band" aria-labelledby="gallery-title">
        <h2 id="gallery-title">
          Your gallery{" "}
          <span>
            {found}/{total}
          </span>
        </h2>
        <p className="bm-band-lead">{found ? "Every picture you've solved, dailies and practice." : "Every picture you solve gets a place here."}</p>
        {MODE_KEYS.map(mode => {
          const list = PICTURES[mode];
          const have = list.filter(p => solved.has(p.id));
          return (
            <div key={mode} className="bm-shelf" data-tone={mode}>
              <h3>
                {modeLabel("bitmap", mode)} <span>{have.length}/{list.length}</span>
              </h3>
              <ul>
                {have.map(p => (
                  <li key={p.id}>
                    <button title={p.title} onClick={() => view(p)}>
                      <Pixels picture={p} />
                    </button>
                  </li>
                ))}
                {Array.from({ length: list.length - have.length }, (_, i) => (
                  <li key={i} className="missing" aria-hidden="true" />
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      <section className="bm-band">
        <h2>How it works</h2>
        <Rules />
      </section>

      <dialog
        ref={viewer}
        className="bm-viewer"
        aria-labelledby="viewer-title"
        onClick={e => e.target === e.currentTarget && e.currentTarget.close()}
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div>
            <Pixels picture={viewing} />
            <h2 id="viewer-title">{viewing.title}</h2>
            <p>{viewing.quip}</p>
            <button className="btn" onClick={() => viewer.current?.close()}>
              Close
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}

function ModeCard({ mode, onStart, onHover, onLeave }: { mode: Mode; onStart: Props["onStart"]; onHover: () => void; onLeave: () => void }) {
  const label = modeLabel("bitmap", mode);
  const daily = loadDaily(mode);
  const status = statusOf(daily);

  return (
    <div className="bm-mode" data-tone={mode} onMouseEnter={onHover} onMouseLeave={onLeave} onFocus={onHover} onBlur={onLeave}>
      <div className="bm-mode-top">
        <div>
          <h2>{label}</h2>
          <span>
            {SIZES[mode]} × {SIZES[mode]}
          </span>
        </div>
        <div className="bm-thumb">{status === "done" ? <Pixels picture={daily.picture} /> : <PixelText text="?" rows={7} />}</div>
      </div>
      <p>{BLURB[mode]}</p>
      <div className="bm-mode-state">
        {status === "done" ? (
          <>
            <span aria-hidden="true">{helpSquares(daily.help)}</span>
            <b>
              {helpScore(daily.help)} pts · {clock(daily.elapsed)}
            </b>
          </>
        ) : (
          <span>{status === "started" ? `In progress · ${clock(daily.elapsed)}` : "Not played yet"}</span>
        )}
      </div>
      <div className="bm-mode-buttons">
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
