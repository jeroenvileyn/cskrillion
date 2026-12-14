import { useCallback, useEffect, useState } from "react";
import { Home } from "./components/Home";
import { ArcadeLink } from "@core/components/ArcadeLink";
import { Leaderboard } from "@core/components/Leaderboard";
import { Nickname } from "@core/components/Nickname";
import { Results } from "./components/Results";
import { Reveal } from "./components/Reveal";
import { Round } from "./components/Round";
import { scoreboardEnabled } from "@core/api";
import { getNickname, stats } from "@core/profile";
import { dailyStatus, newGame, puzzleNumber, saveDaily, totalScore, type GameState, type Mode, type RoundResult } from "./game/session";

type Screen = "home" | "nickname" | "round" | "reveal" | "results" | "leaderboard";
type NickReason = "first" | "change" | "join";

export function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [game, setGame] = useState<GameState | null>(null);
  const [round, setRound] = useState(0);
  const [nickname, setNicknameState] = useState(getNickname);
  const [nickFlow, setNickFlow] = useState<{ reason: NickReason; then: () => void } | null>(null);
  const [askedThisVisit, setAsked] = useState(false);
  const [boardMode, setBoardMode] = useState<Mode>("cyber");
  const [boardBack, setBoardBack] = useState<Screen>("home");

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

  const launch = (mode: Mode, daily: boolean) => {
    const g = newGame(mode, daily);
    if (g.results.length >= g.prompts.length) {
      setGame(g);
      setScreen("results");
    } else {
      startRound(g, g.results.length);
    }
  };

  const askNickname = (reason: NickReason, then: () => void) => {
    setNickFlow({ reason, then });
    setScreen("nickname");
  };

  const start = (mode: Mode, daily: boolean) => {
    // Ask once per visit, before a fresh daily, so the score can go on the scoreboard.
    if (scoreboardEnabled && daily && !nickname && !askedThisVisit && dailyStatus(mode) === "new") {
      setAsked(true);
      return askNickname("first", () => launch(mode, daily));
    }
    launch(mode, daily);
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

  const openBoard = (mode: Mode, back: Screen) => {
    setBoardMode(mode);
    setBoardBack(back);
    setScreen("leaderboard");
  };

  const prompt = game?.prompts[round];
  const result = game?.results[round];
  const playing = screen === "round" || screen === "reveal";
  const streak = stats().streak; // any game counts towards the daily streak

  return (
    <>
      <header className="topbar">
        <div className="topbar-left">
          {!playing && <ArcadeLink />}
          <button className="logo" onClick={() => !playing && setScreen("home")} disabled={playing} aria-label="Edge Case home">
            &gt;_ edge<span className="accent">case</span>
          </button>
        </div>
        <nav className="topnav">
          <span className="muted hide-narrow">Daily #{puzzleNumber()}</span>
          {streak > 0 && (
            <span className="streak" title={`${streak}-day streak`}>
              🔥 {streak}
            </span>
          )}
          {scoreboardEnabled && !playing && (
            <button className="link" onClick={() => openBoard(game?.mode ?? "cyber", screen === "leaderboard" ? boardBack : screen)}>
              Scoreboard
            </button>
          )}
          {!playing && (
            <button
              className="nick-chip"
              onClick={() => askNickname(nickname ? "change" : "first", () => setScreen("home"))}
              title={nickname ? "Change nickname" : "Pick a nickname"}
            >
              @{nickname ?? "anonymous"}
            </button>
          )}
        </nav>
      </header>
      <main>
        {screen === "home" && <Home onStart={start} onLeaderboard={() => openBoard("cyber", "home")} />}
        {screen === "nickname" && nickFlow && (
          <Nickname
            reason={nickFlow.reason}
            onDone={nick => {
              setNicknameState(nick);
              nickFlow.then();
            }}
          />
        )}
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
        {screen === "results" && game && (
          <Results
            key={nickname ?? ""}
            game={game}
            onHome={() => setScreen("home")}
            onJoin={() => askNickname("join", () => setScreen("results"))}
            onLeaderboard={() => openBoard(game.mode, "results")}
          />
        )}
        {screen === "leaderboard" && <Leaderboard game="edge-case" key={boardMode} initialMode={boardMode} onBack={() => setScreen(boardBack)} />}
      </main>
    </>
  );
}
