import { useCallback, useEffect, useState } from "react";
import { Home } from "./components/Home";
import { Results } from "./components/Results";
import { Reveal } from "./components/Reveal";
import { Round } from "./components/Round";
import { newGame, puzzleNumber, saveDaily, totalScore, type GameState, type Mode, type RoundResult } from "./game/session";

type Screen = "home" | "round" | "reveal" | "results";

export function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [game, setGame] = useState<GameState | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0); // braces matter: newer browsers return a promise, which React would take for a cleanup
  }, [screen]);

  const update = (next: GameState) => {
    saveDaily(next);
    setGame(next);
  };

  const startRound = (g: GameState, i: number) => {
    const results = g.results.slice(0, i);
    results[i] = { promptId: g.prompts[i]!.id, answer: null, tier: "miss", points: 0, pending: true };
    update({ ...g, results });
    setRound(i);
    setScreen("round");
  };

  const start = (mode: Mode, daily: boolean) => {
    const g = newGame(mode, daily);
    if (g.results.length >= g.prompts.length) {
      setGame(g);
      setScreen("results");
    } else {
      startRound(g, g.results.length);
    }
  };

  const finishRound = useCallback((result: RoundResult) => {
    setGame(g => {
      if (!g) return g;
      const results = g.results.slice();
      results[results.length - 1] = result;
      const next = { ...g, results };
      saveDaily(next);
      return next;
    });
    setScreen("reveal");
  }, []);

  const next = () => {
    if (!game) return;
    if (round + 1 >= game.prompts.length) setScreen("results");
    else startRound(game, round + 1);
  };

  const quit = () => {
    if (game?.daily && !confirm("Leave? This round will count as a timeout.")) return;
    setScreen("home");
  };

  const prompt = game?.prompts[round];
  const result = game?.results[round];

  return (
    <>
      <header className="topbar">
        <span className="logo">
          &gt;_ edge<span className="accent">case</span>
        </span>
        <span className="muted">Daily #{puzzleNumber()}</span>
      </header>
      <main>
        {screen === "home" && <Home onStart={start} />}
        {screen === "round" && game && prompt && (
          <Round
            key={`${game.mode}-${round}`}
            prompt={prompt}
            roundNumber={round + 1}
            totalRounds={game.prompts.length}
            score={totalScore(game.results)}
            results={game.results}
            onFinish={finishRound}
            onQuit={quit}
          />
        )}
        {screen === "reveal" && game && prompt && result && (
          <Reveal
            prompt={prompt}
            result={result}
            roundNumber={round + 1}
            totalRounds={game.prompts.length}
            score={totalScore(game.results)}
            isLast={round + 1 >= game.prompts.length}
            onNext={next}
          />
        )}
        {screen === "results" && game && <Results game={game} onHome={() => setScreen("home")} />}
      </main>
    </>
  );
}
