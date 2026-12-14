import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Bug } from "@core/components/Bug";
import { NextDailyCountdown } from "@core/components/Effects";
import { createField, toneColor, type Field } from "@core/particles";
import { stats } from "@core/profile";
import { MAX_TRIES, MODE_KEYS, ROUND_SECONDS, ROUNDS, TRY_POINTS, type Mode } from "@shared/spot-the-bug/daily";
import { scoreRound, SQUARES } from "@shared/spot-the-bug/scoring";
import { highlight } from "../highlight";
import { dailyStatus, MODE_TONE, peekDaily, prefersStill, toneFor, TRY_LABEL } from "../session";
import "./home.css";

const DAILY_LABEL = { new: "Play daily", started: "Continue daily", done: "View today's result" } as const;

const MODE_INFO: Record<Mode, { label: string; blurb: string; art: string[] }> = {
  security: {
    label: "Security",
    blurb: "Injection, overflows, broken auth and leaky crypto. Every bug has a CWE.",
    art: ['query = f"SELECT * FROM users WHERE id={id}"', "strcpy(buf, input);", "if (token == expected)", "yaml.load(data)", "httpOnly: false"]
  },
  logic: {
    label: "Logic",
    blurb: "Off-by-ones, async traps, floating point and language gotchas.",
    art: ["for (i = 0; i <= n; i++)", "users.forEach(async u => …)", "0.1 + 0.2 === 0.3", "def f(x, seen=[]):", "if (!price) return"]
  },
  mixed: {
    label: "Mixed",
    blurb: "Three security bugs and two logic bugs, taking turns.",
    art: ["defer f.Close()", "jwt.decode(token)", "[row] * size", "md5($password)", "lo = mid;"]
  }
};

/** A snippet that is not in the game, so the example never spoils a round. */
const DEMO_CODE = ["def can_vote(age):", "    if age > 18:", "        return True", "    return False"];
const DEMO_STEPS = [
  { at: null, wrong: [] as number[], hit: false },
  { at: 4, wrong: [], hit: false },
  { at: null, wrong: [4], hit: false },
  { at: 2, wrong: [4], hit: false },
  { at: null, wrong: [4], hit: true },
  { at: null, wrong: [4], hit: true }
];
const DEMO_MS = [900, 900, 1100, 900, 1600, 1400];

/** Taps a wrong line, then the right one, and shows what that scores. */
function useDemo() {
  const [step, setStep] = useState(() => (prefersStill() ? 4 : 0));
  useEffect(() => {
    if (prefersStill()) return;
    const id = setTimeout(() => setStep(s => (s + 1) % DEMO_STEPS.length), DEMO_MS[step]);
    return () => clearTimeout(id);
  }, [step]);
  return DEMO_STEPS[step]!;
}

interface Props {
  onStart: (mode: Mode, daily: boolean) => void;
}

export function Home({ onStart }: Props) {
  const demo = useDemo();
  const s = stats("spot-the-bug");
  const [tone, setTone] = useState("accent");
  const [poked, setPoked] = useState(0);
  const [launching, setLaunching] = useState(false);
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
    field.current?.burst(box.left + box.width / 2, box.top + box.height / 2, toneColor(tone), 40);
    setPoked(n => n + 1);
  };

  const start = (mode: Mode, daily: boolean) => {
    if (launching) return;
    if (prefersStill() || (daily && dailyStatus(mode) === "done")) return onStart(mode, daily);
    setLaunching(true);
    setTimeout(() => onStart(mode, daily), 520);
  };

  const scrollTo = (top: number) => window.scrollTo({ top, behavior: prefersStill() ? "auto" : "smooth" });

  return (
    <div className={launching ? "sb-home launching" : "sb-home"} data-tone={tone}>
      <canvas ref={canvasRef} className="sb-field" aria-hidden="true" />

      <section className="sb-hero">
        <div className="sb-grid" aria-hidden="true" />
        <div className="sb-glow" aria-hidden="true" />

        <div ref={bugRef} className="sb-hang" aria-hidden="true">
          <div key={poked} className={poked ? "sb-poked" : undefined}>
            <div className="swing" onClick={poke}>
              <div className="thread" />
              <Bug />
            </div>
          </div>
        </div>

        <h1>
          Spot the <em data-text="bug">bug</em>
        </h1>
        <p className="sb-lead">
          {ROUNDS} snippets, one bug each. Tap the broken line before the fuse burns out. <b>The fewer tries you need, the more it's worth.</b>
        </p>

        <div className={demo.hit ? "sb-demo hit" : "sb-demo"} aria-hidden="true">
          <div className="sb-demo-bar">
            <span>~/can_vote.py</span>
            <span className="sb-demo-verdict">{demo.hit && <b>+{TRY_POINTS[1]} {SQUARES[2]}</b>}</span>
          </div>
          <div className="sb-demo-code">
            {DEMO_CODE.map((line, i) => {
              const n = i + 1;
              const cls = demo.hit && n === 2 ? "hit" : demo.wrong.includes(n) ? "miss" : demo.at === n ? "aim" : "";
              return (
                <div key={n} className={`sb-demo-line ${cls}`}>
                  <span className="ln">{n}</span>
                  <code>{highlight(line, "python")}</code>
                </div>
              );
            })}
          </div>
          <div className="sb-demo-note">{demo.hit ? "age > 18 shuts out 18-year-olds. Should be >=." : " "}</div>
        </div>

        <div className="sb-modes">
          {MODE_KEYS.map(mode => (
            <ModeCard key={mode} mode={mode} onStart={start} onHover={() => setTone(MODE_TONE[mode])} onLeave={() => setTone("accent")} />
          ))}
        </div>

        {s.games > 0 && (
          <div className="sb-stats" aria-label="Your stats">
            <Stat label="Streak" value={`${s.streak}${s.streak > 0 ? " 🔥" : ""}`} />
            <Stat label="Dailies" value={s.games} />
            <Stat label="Average" value={s.average} />
            <Stat label="Best" value={s.best} />
            <Stat label="First-try finds" value={s.highlights} />
          </div>
        )}

        <p className="sb-next">
          Next daily in <NextDailyCountdown />
        </p>

        <button className="cue" onClick={() => scrollTo(document.querySelector<HTMLElement>(".sb-band")!.offsetTop - 60)}>
          How scoring works <span aria-hidden="true">↓</span>
        </button>
      </section>

      {([1, 2, 3, 0] as const).map(tries => (
        <section key={tries} className="sb-band" data-tone={toneFor(tries)}>
          <CodeRain seed={tries} />
          <div className="sb-band-info">
            <h2>
              <span aria-hidden="true">{SQUARES[tries]}</span> {TRY_LABEL[tries]}
            </h2>
            <p>
              {tries === 1 && "You read it, you saw it, you tapped it. Full points."}
              {tries === 2 && "One wrong guess. The bug's still yours, at half the price."}
              {tries === 3 && "Last chance. Third time pays, but not much."}
              {tries === 0 && `Out of tries, or the ${ROUND_SECONDS}-second fuse burned out. The bug walks.`}
            </p>
          </div>
          <div className="sb-band-worth">
            {tries ? TRY_POINTS[tries - 1] : 0}
            <span className="sr-only"> points</span>
          </div>
        </section>
      ))}

      <section className="sb-bottom">
        <h2>Five bugs are hiding in today's code.</h2>
        <p>
          You get {MAX_TRIES} tries and {ROUND_SECONDS} seconds per snippet. The daily is the same for everyone and can be played once. Practice
          picks random snippets.
        </p>
        <button className="btn primary" onClick={() => scrollTo(0)}>
          Pick a mode ↑
        </button>
      </section>
    </div>
  );
}

function ModeCard({ mode, onStart, onHover, onLeave }: { mode: Mode; onStart: (mode: Mode, daily: boolean) => void; onHover: () => void; onLeave: () => void }) {
  const info = MODE_INFO[mode];
  const status = dailyStatus(mode);
  const { snippets, rounds } = peekDaily(mode);
  const scored = rounds.map((r, i) => (r.done && snippets[i] ? scoreRound(snippets[i], r.clicks) : null));
  const total = scored.reduce((sum, r) => sum + (r?.points ?? 0), 0);

  return (
    <div className="sb-mode" data-tone={MODE_TONE[mode]} onMouseEnter={onHover} onMouseLeave={onLeave} onFocus={onHover} onBlur={onLeave}>
      <div className="sb-mode-art" aria-hidden="true">
        {info.art.map((line, i) => (
          <code key={i} style={{ "--i": i } as CSSProperties}>
            {line}
          </code>
        ))}
      </div>
      <h2>{info.label}</h2>
      <p>{info.blurb}</p>
      <div className="sb-pips">
        <span className="sr-only">
          {scored.filter(Boolean).length} of {ROUNDS} daily snippets played
        </span>
        {Array.from({ length: ROUNDS }, (_, i) => {
          const r = scored[i];
          return <i key={i} className={r ? "played" : undefined} data-tone={r ? toneFor(r.tries) : undefined} />;
        })}
        {status !== "new" && <b>{total} pts</b>}
      </div>
      <div className="sb-mode-buttons">
        <button className="btn primary" aria-label={`${DAILY_LABEL[status]}: ${info.label}`} onClick={() => onStart(mode, true)}>
          {DAILY_LABEL[status]}
        </button>
        <button className="btn ghost" aria-label={`Practice: ${info.label}`} onClick={() => onStart(mode, false)}>
          Practice
        </button>
      </div>
    </div>
  );
}

const RAIN = [
  "if (user_count > MAX_USERS)", "cursor.execute(query)", "return expected == signature", "for (var i = 0; i < n; i++)",
  "memset(name, 0, sizeof(name));", "slug.Replace(\" \", \"-\");", "defer f.Close()", "lo = mid;", "total * 100",
  "WHERE id NOT IN (SELECT …)", "res.redirect(req.query.next)", "Object.assign(user, req.body)", "budget - spent"
];

/** Slowly scrolling lines of buggy code behind a scoring band. Decorative. */
function CodeRain({ seed }: { seed: number }) {
  const rows = Array.from({ length: 7 }, (_, row) =>
    Array.from({ length: 6 }, (_, i) => RAIN[(row * 5 + i * 3 + seed * 4) % RAIN.length]).join("   ")
  );
  return (
    <div className="sb-rain" aria-hidden="true">
      {rows.map((text, i) => (
        <div key={i} style={{ animationDuration: `${40 + ((i * 7 + seed * 3) % 5) * 9}s`, animationDirection: i % 2 ? "reverse" : "normal" }}>
          {text}   {text}
        </div>
      ))}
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
