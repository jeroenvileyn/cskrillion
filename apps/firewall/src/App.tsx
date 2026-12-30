import { useCallback, useEffect, useState } from "react";
import { ArcadeLink } from "@core/components/ArcadeLink";
import { stats } from "@core/profile";
import { puzzleNumber } from "@shared/firewall/daily";
import { isDone, type Play } from "@shared/firewall/play";
import type { Mode } from "@shared/firewall/rules";
import { Home } from "./components/Home";
import { Results } from "./components/Results";
import { Round } from "./components/Round";
import { loadDaily, newPractice, saveGame, type GameState } from "./session";

type Screen = "home" | "round" | "results";

export function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [game, setGame] = useState<GameState | null>(null);
  /** Goes up with every game started, so a new practice puzzle gets a fresh Round. */
  const [run, setRun] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, run]);

  useEffect(() => {
    if (game) saveGame(game);
  }, [game]);

  const open = (next: GameState) => {
    setGame(next);
    setRun(n => n + 1);
    setScreen(isDone(next.play) ? "results" : "round");
  };
  const start = (mode: Mode, daily: boolean) => open(daily ? loadDaily(mode) : newPractice(mode));

  const setPlay = useCallback((play: Play) => setGame(g => g && { ...g, play }), []);
  const addTime = useCallback((ms: number) => setGame(g => g && { ...g, elapsed: g.elapsed + ms }), []);
  const showResults = useCallback(() => setScreen("results"), []);
  const goHome = () => setScreen("home");
  const streak = stats().streak;

  return (
    <>
      {screen !== "round" && (
        <header className="topbar">
          <div className="topbar-left">
            <ArcadeLink />
            <button className="logo" onClick={goHome} aria-label="Firewall home">
              fire<span className="fw-accent">[wall]</span>
            </button>
          </div>
          <nav className="topnav">
            <span className="muted hide-narrow">Daily #{puzzleNumber()}</span>
            {streak > 0 && (
              <span className="streak" title={`${streak}-day streak`}>
                🔥 {streak}
              </span>
            )}
          </nav>
        </header>
      )}
      <main>
        {screen === "home" && <Home onStart={start} />}
        {screen === "round" && game && <Round key={run} game={game} onPlay={setPlay} onTime={addTime} onDone={showResults} onQuit={goHome} />}
        {screen === "results" && game && <Results key={run} game={game} onStart={start} onHome={goHome} />}
      </main>
    </>
  );
}
