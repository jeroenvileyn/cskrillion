import { useCallback, useEffect, useState } from "react";
import { ArcadeLink } from "@core/components/ArcadeLink";
import { stats } from "@core/profile";
import { puzzleNumber, type Mode } from "@shared/bitmap/daily";
import { Home } from "./components/Home";
import { Round } from "./components/Round";
import { loadDaily, newPractice, saveGame, type GameState } from "./session";

export function App() {
  /** The game being played or looked back at; null is the home page. */
  const [game, setGame] = useState<GameState | null>(null);
  /** Goes up with every game started, so each one gets a fresh Round. */
  const [run, setRun] = useState(0);
  const atHome = game === null;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [atHome, run]);

  useEffect(() => {
    if (game) saveGame(game);
  }, [game]);

  const start = (mode: Mode, daily: boolean) => {
    setGame(daily ? loadDaily(mode) : newPractice(mode));
    setRun(n => n + 1);
  };

  const update = useCallback((change: (g: GameState) => GameState) => setGame(g => g && change(g)), []);
  const streak = stats().streak;

  return (
    <>
      {atHome && (
        <header className="topbar">
          <div className="topbar-left">
            <ArcadeLink />
            <span className="logo">
              bit<span className="bm-accent">map</span>.png
            </span>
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
        {game ? <Round key={run} game={game} onUpdate={update} onStart={start} onHome={() => setGame(null)} /> : <Home onStart={start} />}
      </main>
    </>
  );
}
