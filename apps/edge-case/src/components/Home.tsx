import { useEffect, useRef, useState, type PointerEvent } from "react";
import { scoreboardEnabled } from "@core/api";
import { NextDailyCountdown } from "@core/components/Effects";
import { stats } from "@core/profile";
import { tierInfo } from "@shared/edge-case/tiers";
import type { TierKey } from "@shared/edge-case/types";
import { LAYERS, prefersStill } from "../game/descent";
import { createField, toneColor, type Field } from "../game/particles";
import { dailyStatus, loadDaily, MODES, ROUND_SECONDS, ROUNDS, totalScore, type Mode } from "../game/session";
import { Bug } from "./Bug";
import { LayerArt } from "./LayerArt";
import { TierTag } from "./TierTag";
import "./stack.css";
import "./home.css";

const DAILY_LABEL = { new: "Play daily", started: "Continue daily", done: "View today's result" } as const;

const CARD_ART: Record<Mode, TierKey> = { cyber: "zero", software: "junior", combined: "root" };
const CARD_TEXT: Record<Mode, string> = {
  cyber: "Malware, exploits, ports and the people behind them.",
  software: "Languages, patterns, git and things that broke on Friday.",
  combined: "Both worlds, taking turns. For the full stack of trouble."
};

/** A prompt that is not in the game, so the example never spoils a round. */
const DEMO_PROMPT = "Name a key on a keyboard";
const DEMO: { answer: string; tier: TierKey }[] = [
  { answer: "Enter", tier: "hello" },
  { answer: "Escape", tier: "copy" },
  { answer: "Tab", tier: "junior" },
  { answer: "Scroll Lock", tier: "senior" },
  { answer: "SysRq", tier: "root" },
  { answer: "Compose", tier: "zero" }
];

const LAUNCH_MS = 620;
const BUG_PX = 64;
/** Where the bug hangs, in viewport pixels: above the title at first, lower once it is falling. */
const HANG_PX = 78;
const FALL_VIEWPORT = 0.36;

/** Types each example answer, shows its tier for a moment, then moves on. */
function useDemo() {
  const [step, setStep] = useState(() =>
    prefersStill() ? { index: DEMO.length - 1, chars: 99 } : { index: 0, chars: 0 }
  );
  const sample = DEMO[step.index]!;
  const done = step.chars >= sample.answer.length;
  useEffect(() => {
    if (prefersStill()) return;
    const wait = done ? 2000 : step.chars === 0 ? 600 : 95;
    const id = setTimeout(
      () => setStep(done ? { index: (step.index + 1) % DEMO.length, chars: 0 } : { ...step, chars: step.chars + 1 }),
      wait
    );
    return () => clearTimeout(id);
  }, [step, done]);
  return { text: sample.answer.slice(0, step.chars), tier: done ? tierInfo(sample.tier) : null, tone: sample.tier };
}

interface Props {
  onStart: (mode: Mode, daily: boolean) => void;
  onLeaderboard: () => void;
}

export function Home({ onStart, onLeaderboard }: Props) {
  const demo = useDemo();
  const s = stats("edge-case");
  const [reached, setReached] = useState(0); // layer the bug is in; 0 = surface
  const [launching, setLaunching] = useState(false);
  const [poked, setPoked] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const field = useRef<Field | null>(null);
  const launchTimer = useRef(0);

  useEffect(() => {
    if (prefersStill()) return;
    const f = createField(canvasRef.current!);
    field.current = f;
    return () => {
      f.destroy();
      field.current = null;
      clearTimeout(launchTimer.current);
    };
  }, []);

  // Scrolling is falling: the bug stays in view while the layers come up past it.
  useEffect(() => {
    const strata = [...rootRef.current!.querySelectorAll<HTMLElement>(".stratum")];
    let lastY = window.scrollY;
    let last = -1;
    const onScroll = () => {
      const y = window.scrollY;
      const progress = Math.min(y / (window.innerHeight * 0.6), 1);
      const bugTop = HANG_PX + (window.innerHeight * FALL_VIEWPORT - HANG_PX) * progress;
      riderRef.current!.style.transform = `translateY(${bugTop}px)`;
      field.current?.shift(y - lastY);
      lastY = y;

      const tops = strata.map(s => s.getBoundingClientRect().top);
      const now = tops.filter(top => top < bugTop + BUG_PX).length;
      if (last >= 0 && now > last) {
        field.current?.burst(window.innerWidth / 2, tops[now - 1]!, toneColor(LAYERS[now - 1]!.key), 34);
      }
      last = now;
      setReached(now);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const start = (mode: Mode, daily: boolean) => {
    if (launching) return;
    if (prefersStill() || (daily && dailyStatus(mode) === "done")) return onStart(mode, daily);
    setLaunching(true);
    const began = performance.now();
    let last = began;
    requestAnimationFrame(function rush(now) {
      field.current?.shift(Math.max(now - last, 0) * 3);
      last = now;
      if (now - began < LAUNCH_MS) requestAnimationFrame(rush);
    });
    launchTimer.current = window.setTimeout(() => onStart(mode, daily), LAUNCH_MS);
  };

  const lean = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    riderRef.current!.style.setProperty("--lean", String((e.clientX / window.innerWidth - 0.5) * 2));
  };

  const poke = () => {
    const box = riderRef.current!.getBoundingClientRect();
    field.current?.burst(window.innerWidth / 2, box.top + BUG_PX / 2, toneColor(LAYERS[reached - 1]?.key ?? demo.tone), 40);
    setPoked(n => n + 1);
  };

  const scrollTo = (top: number) => window.scrollTo({ top, behavior: prefersStill() ? "auto" : "smooth" });
  const layer = LAYERS[reached - 1];
  const tone = layer?.key ?? (demo.tier ? demo.tone : "junior");
  useEffect(() => field.current?.setColor(toneColor(tone)), [tone]);

  return (
    <div ref={rootRef} className={launching ? "home launching" : "home"} data-tone={tone} onPointerMove={lean}>
      <canvas ref={canvasRef} className="home-field" aria-hidden="true" />

      <div ref={riderRef} className="rider" aria-hidden="true">
        <div className="rider-lean">
          <div key={poked} className={poked ? "rider-poked" : undefined}>
            <div className="swing" onClick={poke}>
              <div className="thread" />
              <Bug />
            </div>
          </div>
        </div>
        {layer && <div key={layer.key} className="rider-points">+{layer.points}</div>}
      </div>

      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-glow" aria-hidden="true" />
        <h1>
          Find the <em data-text="edge case">edge case</em>
        </h1>
        <p className="hero-lead">
          {ROUNDS} prompts, {ROUND_SECONDS} seconds each. The obvious answer barely scores.{" "}
          <b>The rarer it is, the deeper you drop.</b>
        </p>

        <div className="demo" aria-hidden="true">
          <span className="demo-prompt">{DEMO_PROMPT}</span>
          <span className="demo-answer">
            <i>$</i> {demo.text}
            <span className="demo-caret" />
          </span>
          <span className="demo-verdict">
            {demo.tier && (
              <>
                <b>+{demo.tier.points}</b> <TierTag tier={demo.tone} />
              </>
            )}
          </span>
        </div>

        <div className="modes">
          {(Object.keys(MODES) as Mode[]).map(mode => (
            <ModeCard key={mode} mode={mode} onStart={start} />
          ))}
        </div>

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

        <button
          className="cue"
          onClick={() => scrollTo(rootRef.current!.querySelector<HTMLElement>(".stratum")!.getBoundingClientRect().top + window.scrollY - 90)}
        >
          How deep can you go? <span aria-hidden="true">↓</span>
        </button>
      </section>

      {LAYERS.map((l, i) => (
        <section key={l.key} className={reached > i ? "stratum breached" : "stratum"} data-tone={l.key}>
          <LayerArt tier={l.key} />
          <div className="stratum-floor" />
          <div className="tier-info">
            <h2>{l.name}</h2>
            <p>{l.blurb}</p>
          </div>
          <div className="tier-worth">
            +{l.points}
            <span className="sr-only"> points</span>
          </div>
        </section>
      ))}

      <section className="bottom">
        <h2>That's the bottom. Now get here with one answer.</h2>
        <p>
          Wrong answers cost nothing, so keep trying until the timer runs out. Small typos are forgiven. Only your first run of each
          daily counts for the scoreboard; practice games never do.
        </p>
        <button className="btn primary" onClick={() => scrollTo(0)}>
          Pick a mode ↑
        </button>
      </section>
    </div>
  );
}

function ModeCard({ mode, onStart }: { mode: Mode; onStart: (mode: Mode, daily: boolean) => void }) {
  const { label } = MODES[mode];
  const status = dailyStatus(mode);
  const results = loadDaily(mode) ?? [];
  const played = results.filter(r => !r.pending).length;

  return (
    <div className="mode-card" data-theme={mode}>
      <LayerArt tier={CARD_ART[mode]} />
      <h2>{label}</h2>
      <p>{CARD_TEXT[mode]}</p>
      <div className="pips">
        <span className="sr-only">
          {played} of {ROUNDS} daily rounds played
        </span>
        {Array.from({ length: ROUNDS }, (_, i) => {
          const r = results[i];
          return <i key={i} className={r && !r.pending ? "played" : undefined} data-tone={r && !r.pending ? r.tier : undefined} />;
        })}
        {status !== "new" && <b>{totalScore(results)} pts</b>}
      </div>
      <div className="mode-buttons">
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

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}
