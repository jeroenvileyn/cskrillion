// The arcade's front page. Everything per game comes from shared/games.ts, so adding a game
// there is enough for it to show up here: the grid, the filters and the "today" strip all scale.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Bug } from "@core/components/Bug";
import { NextDailyCountdown } from "@core/components/Effects";
import { createField, type Field } from "@core/particles";
import { dailyRecords, stats, type DailyRecord } from "@core/profile";
import { puzzleNumber, todayKey } from "@shared/daily";
import { GAME_IDS, GAMES, PARTY_GAMES, type GameId, type GameInfo, type PartyGame } from "@shared/games";

/** Filters only show up once there are enough games to need them. */
const FILTER_FROM = 4;
type Filter = "all" | "todo" | "done";

const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The resolved colour of a CSS colour or variable, for the canvas. */
function resolveColor(el: Element | null, fallback: string) {
  const value = el ? getComputedStyle(el).getPropertyValue("--tone").trim() : "";
  return value || fallback;
}

export function Hub() {
  const today = todayKey();
  const all = stats();
  const todays = (id: GameId) => dailyRecords(id).filter(r => r.day === today);
  const playedToday = GAME_IDS.filter(id => todays(id).length > 0);

  const [filter, setFilter] = useState<Filter>("all");
  const [hover, setHover] = useState<GameId | null>(null);
  const [poked, setPoked] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const bugRef = useRef<HTMLDivElement>(null);
  const field = useRef<Field | null>(null);

  useEffect(() => {
    if (still()) return;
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
    field.current?.setColor(resolveColor(rootRef.current, "#3ddc97"));
  }, [hover]);

  const poke = () => {
    const box = bugRef.current!.getBoundingClientRect();
    field.current?.burst(box.left + box.width / 2, box.top + box.height / 2, resolveColor(rootRef.current, "#3ddc97"), 40);
    setPoked(n => n + 1);
  };

  const shown = GAME_IDS.filter(id => filter === "all" || (filter === "done") === playedToday.includes(id));
  const tone = hover ? GAMES[hover].tone : "var(--accent)";

  return (
    <div ref={rootRef} className="hub" style={{ "--tone": tone } as CSSProperties}>
      <canvas ref={canvasRef} className="hub-field" aria-hidden="true" />

      <header className="topbar">
        <span className="logo">
          ~/<span className="accent">games</span>
        </span>
        <nav className="topnav">
          {all.streak > 0 && (
            <span className="streak" title={`${all.streak}-day streak across all games`}>
              🔥 {all.streak}
            </span>
          )}
        </nav>
      </header>

      <section className="hub-hero">
        <div className="hub-grid" aria-hidden="true" />
        <div className="hub-glow" aria-hidden="true" />

        <div ref={bugRef} className="hub-hang" aria-hidden="true">
          <div key={poked} className={poked ? "hub-poked" : undefined}>
            <div className="swing" onClick={poke}>
              <div className="thread" />
              <Bug />
            </div>
          </div>
        </div>

        <h1>
          Daily games for <em data-text="hackers">hackers</em> and <em data-text="engineers">engineers</em>
        </h1>
        <p className="hub-lead">
          {GAME_IDS.length} short games about security and code. New puzzles every day, the same for everyone. <b>Play any one to keep your streak alive.</b>
        </p>

        <div className="hub-today" aria-label="Today">
          <span className="hub-today-count">
            <b>{playedToday.length}</b>/{GAME_IDS.length} played today
          </span>
          <span className="hub-today-pips" aria-hidden="true">
            {GAME_IDS.map(id => (
              <i
                key={id}
                className={playedToday.includes(id) ? "done" : undefined}
                style={{ "--tone": GAMES[id].tone } as CSSProperties}
                title={GAMES[id].title}
              />
            ))}
          </span>
          <span className="hub-today-next">
            Next daily in <NextDailyCountdown />
          </span>
        </div>
      </section>

      <section className="hub-games" aria-labelledby="games-title">
        <div className="hub-games-head">
          <h2 id="games-title">
            The games <span>{GAME_IDS.length}</span>
          </h2>
          {GAME_IDS.length >= FILTER_FROM && (
            <div className="hub-filters" role="group" aria-label="Show">
              {(
                [
                  ["all", "All"],
                  ["todo", "To play"],
                  ["done", "Played today"]
                ] as const
              ).map(([key, label]) => (
                <button key={key} className={filter === key ? "on" : undefined} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="hub-cards">
          {shown.map(id => (
            <GameCard key={id} game={GAMES[id]} records={todays(id)} today={today} onHover={setHover} />
          ))}
          {shown.length === 0 && <p className="hub-empty">{filter === "done" ? "Nothing played yet today." : "All done for today. See you tomorrow."}</p>}
          {filter === "all" && (
            <div className="hub-soon" aria-label="More games on the way">
              <span className="hub-soon-mark" aria-hidden="true">
                +
              </span>
              <span>More games on the way</span>
            </div>
          )}
        </div>
      </section>

      <section className="hub-games" aria-labelledby="party-title">
        <div className="hub-games-head">
          <h2 id="party-title">
            Party games <span>{PARTY_GAMES.length}</span>
          </h2>
        </div>
        <div className="hub-cards">
          {PARTY_GAMES.map(game => (
            <PartyCard key={game.path} game={game} />
          ))}
        </div>
      </section>

      {all.games > 0 && (
        <section className="hub-stats" aria-label="Your stats">
          <Stat value={all.games} label={all.games === 1 ? "daily finished" : "dailies finished"} />
          <Stat value={`${all.streak}${all.streak > 0 ? " 🔥" : ""}`} label="day streak" />
          <Stat value={all.bestStreak} label="longest streak" />
          <Stat value={GAME_IDS.filter(id => stats(id).games > 0).length} label={`of ${GAME_IDS.length} games tried`} />
        </section>
      )}
    </div>
  );
}

function GameCard({ game, records, today, onHover }: { game: GameInfo; records: DailyRecord[]; today: string; onHover: (id: GameId | null) => void }) {
  const s = stats(game.id);
  const byMode = new Map(records.map(r => [r.mode, r]));

  return (
    <a
      className={records.length ? "game-card played" : "game-card"}
      href={`./${game.path}`}
      style={{ "--tone": game.tone } as CSSProperties}
      onMouseEnter={() => onHover(game.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(game.id)}
      onBlur={() => onHover(null)}
    >
      <CardArt lines={game.art} />

      <span className="game-top">
        <CardLogo logo={game.logo} />
        <span className="game-day">#{puzzleNumber(game.launchDay, today)}</span>
      </span>
      <span className="game-title sr-only">{game.title}</span>
      <span className="game-tagline">{game.tagline}</span>
      <span className="game-format">{game.format}</span>

      <span className="game-modes">
        {game.modes.map(m => {
          const r = byMode.get(m.key);
          return (
            <span key={m.key} className={r ? "game-mode done" : "game-mode"}>
              <span className="game-mode-name">
                {r ? "✓ " : ""}
                {m.label}
              </span>
              {r ? (
                <>
                  <span className="game-mode-squares">{r.squares}</span>
                  <b>{r.points}</b>
                </>
              ) : (
                <span className="game-mode-todo">not played</span>
              )}
            </span>
          );
        })}
      </span>

      <span className="game-foot">
        <span className="game-best">{s.games > 0 ? `best ${s.best}/${game.maxScore} · ${s.games} played` : "new to you"}</span>
        <span className="game-play">
          {records.length ? "Play again" : "Play"} <span aria-hidden="true">→</span>
        </span>
      </span>
    </a>
  );
}

function PartyCard({ game }: { game: PartyGame }) {
  return (
    <a className="game-card" href={`./${game.path}`} style={{ "--tone": game.tone } as CSSProperties}>
      <CardArt lines={game.art} />
      <span className="game-top">
        <CardLogo logo={game.logo} />
      </span>
      <span className="game-title sr-only">{game.title}</span>
      <span className="game-tagline">{game.tagline}</span>
      <span className="game-format">{game.format}</span>
      <span className="game-foot">
        <span className="game-play">
          Play <span aria-hidden="true">→</span>
        </span>
      </span>
    </a>
  );
}

function CardArt({ lines }: { lines: string[] }) {
  return (
    <span className="game-art" aria-hidden="true">
      {lines.map((line, i) => (
        <code key={i} style={{ "--i": i } as CSSProperties}>
          {line}
        </code>
      ))}
    </span>
  );
}

function CardLogo({ logo: [before, accent, after] }: { logo: GameInfo["logo"] }) {
  return (
    <span className="game-logo">
      {before}
      <span className="game-logo-accent">{accent}</span>
      {after}
    </span>
  );
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="hub-stat">
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}
