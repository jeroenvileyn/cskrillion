// Pick a quiz, fill in the players, start.
import { useState, type FormEvent } from "react";
import { ArcadeLink } from "@core/components/ArcadeLink";
import { newGame } from "@shared/kopstuk/engine";
import { playable } from "@shared/kopstuk/quiz";
import { KINDS } from "@shared/kopstuk/types";
import { loadGame, publishGame } from "../live";
import { loadQuizzes } from "../quizzes";
import { go, href } from "../route";
import { Logo } from "./Logo";

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 6;

export function Home() {
  const [quizzes] = useState(loadQuizzes);
  const [running] = useState(() => loadGame()?.phase === "play");
  const [quizId, setQuizId] = useState(quizzes[0]!.id);
  const [names, setNames] = useState(["", "", ""]);

  const quiz = quizzes.find(q => q.id === quizId) ?? quizzes[0]!;
  const rounds = playable(quiz).rounds;
  const players = names.map(n => n.trim()).filter(Boolean);
  const ready = rounds.length > 0 && players.length >= MIN_PLAYERS;

  const start = (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    if (running && !confirm("Er is nog een spel bezig. Een nieuw spel starten en het oude weggooien?")) return;
    publishGame(newGame(quiz, players));
    go("master");
  };

  return (
    <>
      <header className="topbar">
        <ArcadeLink />
        <a className="link" href={href("editor")}>
          Vragen bewerken
        </a>
      </header>
      <main className="ks-home">
        <h1>
          <Logo big />
        </h1>
        <p className="muted">
          Een quizavond waarin je seconden je punten zijn. De quizmaster stelt de vragen en keurt de antwoorden goed, de kandidaten kijken naar het grote scherm.
        </p>

        {running && (
          <p className="ks-resume">
            Er is nog een spel bezig. <a href={href("master")}>Verder spelen →</a>
          </p>
        )}

        <form onSubmit={start}>
          <label className="ks-field">
            <span>Quiz</span>
            <select value={quiz.id} onChange={e => setQuizId(e.target.value)}>
              {quizzes.map(q => (
                <option key={q.id} value={q.id}>
                  {q.title || "Zonder titel"}
                </option>
              ))}
            </select>
          </label>

          <ol className="ks-rounds">
            {rounds.map(r => (
              <li key={r.id}>
                <b>{r.title}</b> <span>{KINDS[r.kind].rule}</span>
              </li>
            ))}
          </ol>
          {rounds.length === 0 && <p className="ks-error">Deze quiz heeft nog geen vragen met antwoorden.</p>}

          <fieldset className="ks-names">
            <legend>Kandidaten ({MIN_PLAYERS} tot {MAX_PLAYERS})</legend>
            {names.map((name, i) => (
              <input
                key={i}
                value={name}
                maxLength={20}
                placeholder={`Kandidaat ${i + 1}`}
                aria-label={`Kandidaat ${i + 1}`}
                onChange={e => setNames(names.with(i, e.target.value))}
              />
            ))}
            {names.length < MAX_PLAYERS && (
              <button type="button" className="btn ghost" onClick={() => setNames([...names, ""])}>
                + Kandidaat
              </button>
            )}
          </fieldset>

          <button className="btn primary" disabled={!ready}>
            Start het spel
          </button>
        </form>
      </main>
    </>
  );
}
