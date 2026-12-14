import { useCallback, useEffect, useState } from "react";
import { ArcadeLink } from "@core/components/ArcadeLink";
import { stats } from "@core/profile";
import { MAX_TRIES, puzzleNumber, type Mode } from "@shared/spot-the-bug/daily";
import { scoreRound } from "@shared/spot-the-bug/scoring";
import { Home } from "./components/Home";
import { Results } from "./components/Results";
import { Round } from "./components/Round";
import { newGame, saveGame, scored, totalScore, type GameState } from "./session";

type Screen = "home" | "round" | "results";

export function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [game, setGame] = useState<GameState | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  const update = useCallback((fn: (g: GameState) => GameState) => {
    setGame(g => {
      if (!g) return g;
      const next = fn(g);
      saveGame(next);
      return next;
    });
  }, []);

  const startRound = (g: GameState, i: number) => {
    const rounds = g.rounds.slice(0, i);
    rounds[i] = { clicks: [], done: false };
    const next = { ...g, rounds };
    saveGame(next);
    setGame(next);
    setRound(i);
    setScreen("round");
  };

  const start = (mode: Mode, daily: boolean) => {
    const g = newGame(mode, daily);
    if (g.rounds.length >= g.snippets.length) {
      setGame(g);
      setScreen("results");
    } else {
      startRound(g, g.rounds.length);
    }
  };

  const clickLine = useCallback(
    (line: number) =>
      update(g => {
        const rounds = g.rounds.slice();
        const r = rounds[rounds.length - 1]!;
        if (r.done) return g;
        const clicks = [...r.clicks, line];
        const found = scoreRound(g.snippets[rounds.length - 1]!, clicks).tries > 0;
        rounds[rounds.length - 1] = { clicks, done: found || clicks.length >= MAX_TRIES };
        return { ...g, rounds };
      }),
    [update]
  );

  const timeout = useCallback(
    () =>
      update(g => {
        const rounds = g.rounds.slice();
        rounds[rounds.length - 1] = { ...rounds[rounds.length - 1]!, done: true };
        return { ...g, rounds };
      }),
    [update]
  );

  const next = () => {
    if (!game) return;
    if (round + 1 >= game.snippets.length) setScreen("results");
    else startRound(game, round + 1);
  };

  const quit = () => {
    if (game?.daily && !confirm("Leave? This snippet will count as missed.")) return;
    setScreen("home");
  };

  const snippet = game?.snippets[round];
  const state = game?.rounds[round];
  const streak = stats().streak;

  return (
    <>
      {screen !== "round" && (
        <header className="topbar">
          <div className="topbar-left">
            <ArcadeLink />
            <button className="logo" onClick={() => setScreen("home")} aria-label="Spot the Bug home">
              spot<span className="accent">_the_</span>bug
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
        {screen === "round" && game && snippet && state && (
          <Round
            key={`${game.mode}-${round}-${snippet.id}`}
            mode={game.mode}
            snippet={snippet}
            state={state}
            roundNumber={round + 1}
            totalRounds={game.snippets.length}
            score={totalScore(game)}
            past={scored(game)
              .slice(0, round)
              .map(r => r.tries)}
            onClick={clickLine}
            onTimeout={timeout}
            onNext={next}
            onQuit={quit}
            isLast={round + 1 >= game.snippets.length}
          />
        )}
        {screen === "results" && game && <Results game={game} onHome={() => setScreen("home")} onReplay={() => start(game.mode, false)} />}
      </main>
    </>
  );
}
