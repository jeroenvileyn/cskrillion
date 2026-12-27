// Every answer with a button to approve it, or to take the approval back.
import { answerValue, markCorrect, unmark } from "@shared/kopstuk/engine";
import type { GameState, Question } from "@shared/kopstuk/types";
import type { Act } from "../live";

export function HostAnswers({ state, question, act }: { state: GameState; question: Question; act: Act }) {
  const kind = state.quiz.rounds[state.round]?.kind;
  const sign = kind === "final" ? "−" : "+";

  return (
    <ol className="ks-answers">
      {question.answers.map((a, i) => {
        const found = state.found[i];
        const finder = found && state.players.find(p => p.id === found.by);
        const value = answerValue(state, i);
        return (
          <li key={i} className={[found && "found", kind === "gallery" && i === state.focus && "now"].filter(Boolean).join(" ")}>
            <kbd>{i < 10 ? (i + 1) % 10 : ""}</kbd>
            <span className="ks-answer">
              <b>{a.text}</b>
              {a.tiles && <small>{a.tiles.join(" · ")}</small>}
            </span>
            {found ? (
              <>
                <span className="ks-finder">✓ {finder?.name}</span>
                <button className="btn ghost" onClick={() => act(s => unmark(s, i))}>
                  Herstel
                </button>
              </>
            ) : (
              <button className="btn ks-right" disabled={state.phase === "end"} onClick={() => act(s => markCorrect(s, i))}>
                Juist{value > 0 && ` ${sign}${value} s`}
              </button>
            )}
          </li>
        );
      })}
    </ol>
  );
}
