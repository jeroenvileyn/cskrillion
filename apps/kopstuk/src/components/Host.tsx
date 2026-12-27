// The quizmaster's page: sees every answer, judges, and runs the clock. All rules live in the engine.
import { useEffect } from "react";
import {
  currentQuestion,
  currentRound,
  endGame,
  goTo,
  markCorrect,
  nextQuestion,
  pass,
  prevQuestion,
  skipPhoto,
  toggleClock,
  togglePrompt,
  toggleReveal
} from "@shared/kopstuk/engine";
import { KINDS, type GameState } from "@shared/kopstuk/types";
import { useGame, type Act } from "../live";
import { go, href, openScreen } from "../route";
import { HostAnswers } from "./HostAnswers";
import { HostMedia } from "./HostMedia";
import { HostPlayers } from "./HostPlayers";
import { Logo } from "./Logo";

export function Host() {
  const [state, act] = useGame();
  if (!state) {
    return (
      <main className="ks-home">
        <p>Er is nog geen spel bezig.</p>
        <a href={href("home")}>Start een nieuw spel →</a>
      </main>
    );
  }
  return <Desk state={state} act={act} />;
}

/** Keyboard shortcuts, so the quizmaster can keep their eyes on the players. */
function useShortcuts(act: Act) {
  useEffect(() => {
    const moves: Record<string, (s: GameState) => GameState> = {
      " ": s => toggleClock(s),
      p: s => pass(s),
      f: s => (currentRound(s)?.kind === "gallery" ? skipPhoto(s) : pass(s)),
      j: s => (["gallery", "series"].includes(currentRound(s)?.kind ?? "") ? markCorrect(s, s.focus) : s),
      n: s => nextQuestion(s),
      t: toggleReveal
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.closest("input, select, textarea, video")) return;
      const digit = /^[0-9]$/.test(e.key) ? (Number(e.key) + 9) % 10 : -1;
      const move = digit >= 0 ? (s: GameState) => markCorrect(s, digit) : moves[e.key.toLowerCase()];
      if (!move) return;
      e.preventDefault();
      // Otherwise the space bar would also press the button that was clicked last.
      target.closest("button")?.blur();
      act(move);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [act]);
}

function Desk({ state, act }: { state: GameState; act: Act }) {
  useShortcuts(act);
  const round = currentRound(state);
  const question = currentQuestion(state);
  if (!round || !question) return null;

  const running = state.clockSince !== null;
  const ended = state.phase === "end";
  const isFirst = state.round === 0 && state.question === 0;
  const isLast = state.round === state.quiz.rounds.length - 1 && state.question === round.questions.length - 1;
  const winner = state.players.find(p => p.id === state.winner);

  const finish = () => {
    if (confirm("Het spel nu beëindigen? De kandidaat met de meeste seconden wint.")) act(s => endGame(s));
  };

  return (
    <div className="ks-host">
      <header className="topbar">
        <a href={href("home")} className="ks-home-link" title="Naar het begin">
          <Logo />
        </a>
        <nav className="ks-actions">
          <button className="btn primary" onClick={openScreen}>
            Open groot scherm ↗
          </button>
          {!ended && (
            <button className="btn ghost" onClick={finish}>
              Beëindig spel
            </button>
          )}
        </nav>
      </header>

      <nav className="ks-tabs" aria-label="Rondes">
        {state.quiz.rounds.map((r, i) => (
          <button key={r.id} aria-current={i === state.round ? "step" : undefined} onClick={() => i !== state.round && act(s => goTo(s, i, 0))}>
            {i + 1}. {r.title}
          </button>
        ))}
      </nav>

      <div className="ks-desk">
        <section className="ks-card" aria-label="Vraag">
          {ended && winner && (
            <p className="ks-resume">
              🏆 <b>{winner.name}</b> wint!{" "}
              <button className="btn primary" onClick={() => go("home")}>
                Nieuw spel
              </button>
            </p>
          )}
          <p className="muted small">{KINDS[round.kind].rule}</p>
          <p className="ks-count">
            Vraag {state.question + 1} van {round.questions.length}
          </p>
          <h1 className="ks-host-prompt">{question.prompt}</h1>

          <HostMedia state={state} question={question} act={act} />
          <HostAnswers state={state} question={question} act={act} />

          <div className="ks-actions ks-controls">
            {KINDS[round.kind].clock && (
              <button className={running ? "btn ks-stop" : "btn primary"} disabled={ended} onClick={() => act(s => toggleClock(s))}>
                {running ? "■ Stop klok" : "▶ Start klok"} <kbd>spatie</kbd>
              </button>
            )}
            {round.kind === "gallery" && (
              <button className="btn ghost" disabled={ended} onClick={() => act(skipPhoto)}>
                Fout, volgende foto <kbd>F</kbd>
              </button>
            )}
            <button className="btn ghost" disabled={ended} onClick={() => act(s => pass(s))}>
              {round.kind === "series" ? "Fout, volgende kandidaat" : "Pas, volgende kandidaat"} <kbd>P</kbd>
            </button>
          </div>
          <div className="ks-actions">
            <button className="btn ghost" aria-pressed={state.revealed} onClick={() => act(toggleReveal)}>
              {state.revealed ? "Verberg antwoorden" : "Toon antwoorden"} <kbd>T</kbd>
            </button>
            <button className="btn ghost" aria-pressed={state.showPrompt} onClick={() => act(togglePrompt)}>
              {state.showPrompt ? "Verberg vraag" : "Toon vraag"}
            </button>
            <span className="ks-spacer" />
            <button className="btn ghost" disabled={isFirst} onClick={() => act(s => prevQuestion(s))}>
              ← Vorige
            </button>
            <button className="btn primary" disabled={isLast || ended} onClick={() => act(s => nextQuestion(s))}>
              Volgende vraag → <kbd>N</kbd>
            </button>
          </div>
        </section>

        <HostPlayers state={state} act={act} />
      </div>
    </div>
  );
}
