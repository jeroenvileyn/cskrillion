import { useCallback, useState } from "react";
import { scoreboardEnabled } from "@core/api";
import { ArcadeLink } from "@core/components/ArcadeLink";
import { Leaderboard } from "@core/components/Leaderboard";
import { Nickname } from "@core/components/Nickname";
import { getNickname, stats } from "@core/profile";
import { MAX_TRIES, puzzleNumber, type Mode } from "@shared/spot-the-bug/daily";
import { scoreRound } from "@shared/spot-the-bug/scoring";
import { Home } from "./components/Home";
import { Results } from "./components/Results";
import { Round } from "./components/Round";
import { dailyStatus, newGame, saveGame, totalScore, type GameState } from "./session";

type Screen = "home" | "nickname" | "round" | "results" | "leaderboard";
type NickReason = "first" | "change" | "join";

export function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [game, setGame] = useState<GameState | null>(null);
  const [round, setRound] = useState(0);
  const [nickname, setNicknameState] = useState(getNickname);
  const [nickFlow, setNickFlow] = useState<{ reason: NickReason; then: () => void } | null>(null);
  const [askedThisVisit, setAsked] = useState(false);
  const [boardMode, setBoardMode] = useState<Mode>("mixed");
  const [boardBack, setBoardBack] = useState<Screen>("home");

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

  const launch = (mode: Mode, daily: boolean) => {
    const g = newGame(mode, daily);
    if (g.rounds.length >= g.snippets.length) {
      setGame(g);
      setScreen("results");
    } else {
      startRound(g, g.rounds.length);
    }
  };

  const askNickname = (reason: NickReason, then: () => void) => {
    setNickFlow({ reason, then });
    setScreen("nickname");
  };

  const start = (mode: Mode, daily: boolean) => {
    if (scoreboardEnabled && daily && !nickname && !askedThisVisit && dailyStatus(mode) === "new") {
      setAsked(true);
      return askNickname("first", () => launch(mode, daily));
    }
    launch(mode, daily);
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

  const openBoard = (mode: Mode, back: Screen) => {
    setBoardMode(mode);
    setBoardBack(back);
    setScreen("leaderboard");
  };

  const snippet = game?.snippets[round];
  const state = game?.rounds[round];
  const playing = screen === "round" && !!state && !state.done;
  const streak = stats().streak;

  return (
    <>
      <header className="topbar">
        <div className="topbar-left">
          {!playing && <ArcadeLink />}
          <button className="logo" onClick={() => !playing && setScreen("home")} disabled={playing} aria-label="Spot the Bug home">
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
          {scoreboardEnabled && !playing && (
            <button className="link" onClick={() => openBoard(game?.mode ?? "mixed", screen === "leaderboard" ? boardBack : screen)}>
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
        {screen === "home" && <Home onStart={start} onLeaderboard={() => openBoard("mixed", "home")} />}
        {screen === "nickname" && nickFlow && (
          <Nickname
            reason={nickFlow.reason}
            onDone={nick => {
              setNicknameState(nick);
              nickFlow.then();
            }}
          />
        )}
        {screen === "round" && game && snippet && state && (
          <Round
            key={`${game.mode}-${round}-${snippet.id}`}
            snippet={snippet}
            state={state}
            roundNumber={round + 1}
            totalRounds={game.snippets.length}
            score={totalScore(game)}
            onClick={clickLine}
            onTimeout={timeout}
            onNext={next}
            onQuit={quit}
            isLast={round + 1 >= game.snippets.length}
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
        {screen === "leaderboard" && (
          <Leaderboard game="spot-the-bug" key={boardMode} initialMode={boardMode} onBack={() => setScreen(boardBack)} />
        )}
      </main>
    </>
  );
}
