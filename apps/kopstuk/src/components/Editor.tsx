// Make your own quizzes. Every change is saved straight away in this browser.
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { blankQuiz, blankRound, clampSeconds, MAX_SECONDS, readQuiz } from "@shared/kopstuk/quiz";
import { KINDS, type Quiz, type RoundKind } from "@shared/kopstuk/types";
import { inlineFiles, pruneFiles, storeInlineFiles } from "../files";
import { loadGame } from "../live";
import { loadQuizzes, saveQuizzes } from "../quizzes";
import { href } from "../route";
import { RoundEditor } from "./RoundEditor";

function download(quiz: Quiz) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(quiz, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${quiz.title.replace(/[^\p{L}\p{N}]+/gu, "-") || "quiz"}.kopstuk.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const reason = (error: unknown) => (error instanceof Error ? error.message : String(error));

export function Editor() {
  const [quizzes, setQuizzes] = useState(loadQuizzes);
  const [quizId, setQuizId] = useState(quizzes[0]!.id);
  const [error, setError] = useState("");
  const latest = useRef(quizzes);
  const quiz = quizzes.find(q => q.id === quizId) ?? quizzes[0]!;

  // Clean up uploads nobody uses, but not those of the game in progress.
  useEffect(() => {
    const game = loadGame();
    pruneFiles(game ? [...latest.current, game.quiz] : latest.current).catch(e => console.warn("Opruimen mislukt", e));
  }, []);

  const store = (next: Quiz[]) => {
    latest.current = next;
    setQuizzes(next);
    setError(saveQuizzes(next) ? "" : "Opslaan lukt niet: de opslag van je browser is vol of geblokkeerd.");
  };

  /** Applies a change to a copy of the open quiz and saves it. Works on the latest version, since uploads finish later. */
  const edit = (change: (draft: Quiz) => void) => {
    store(
      latest.current.map(q => {
        if (q.id !== quiz.id) return q;
        const draft = structuredClone(q);
        change(draft);
        return draft;
      })
    );
  };

  const add = (q: Quiz) => {
    store([...latest.current, q]);
    setQuizId(q.id);
  };

  const remove = () => {
    if (!confirm(`"${quiz.title}" verwijderen? Dit kan je niet ongedaan maken.`)) return;
    saveQuizzes(latest.current.filter(q => q.id !== quiz.id));
    const rest = loadQuizzes();
    store(rest);
    setQuizId(rest[0]!.id);
  };

  const importFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      add(await storeInlineFiles(readQuiz(JSON.parse(await file.text()))));
    } catch (e) {
      setError(`Dit bestand kan niet worden ingelezen: ${reason(e)}`);
    }
    input.value = "";
  };

  const exportFile = () => inlineFiles(quiz).then(download, e => setError(`Exporteren mislukt: ${reason(e)}`));

  return (
    <>
      <header className="topbar">
        <a className="arcade-link" href={href("home")}>
          ← Kopstuk
        </a>
        <span className="muted small">Wijzigingen worden automatisch bewaard</span>
      </header>
      <main className="ks-editor">
        <h1>Vragen bewerken</h1>
        <div className="ks-actions">
          <select aria-label="Kies een quiz" value={quiz.id} onChange={e => setQuizId(e.target.value)}>
            {quizzes.map(q => (
              <option key={q.id} value={q.id}>
                {q.title || "Zonder titel"}
              </option>
            ))}
          </select>
          <button className="btn primary" onClick={() => add(blankQuiz())}>
            + Nieuwe quiz
          </button>
          <label className="btn ghost ks-file">
            Importeer
            <input type="file" accept=".json,application/json" onChange={importFile} />
          </label>
          <button className="btn ghost" onClick={exportFile}>
            Exporteer
          </button>
          <button className="btn ghost" onClick={remove}>
            Verwijder quiz
          </button>
        </div>
        {error && (
          <p className="ks-error" role="alert">
            {error}
          </p>
        )}

        <div key={quiz.id}>
          <div className="ks-row">
            <label className="ks-field">
              <span>Titel</span>
              <input value={quiz.title} maxLength={80} onChange={e => edit(d => void (d.title = e.target.value))} />
            </label>
            <label className="ks-field ks-narrow">
              <span>Startseconden</span>
              <input type="number" min={1} max={MAX_SECONDS} defaultValue={quiz.startSeconds} onChange={e => edit(d => void (d.startSeconds = clampSeconds(e.target.value)))} />
            </label>
          </div>

          {quiz.rounds.map((round, r) => (
            <RoundEditor
              key={round.id}
              round={round}
              onChange={change => edit(d => change(d.rounds.find(x => x.id === round.id)!))}
              onMoveUp={r > 0 ? () => edit(d => d.rounds.splice(r - 1, 0, ...d.rounds.splice(r, 1))) : undefined}
              onRemove={() => confirm(`Ronde "${round.title}" verwijderen?`) && edit(d => d.rounds.splice(r, 1))}
              onError={setError}
            />
          ))}

          <h2>Ronde toevoegen</h2>
          <div className="ks-actions">
            {(Object.keys(KINDS) as RoundKind[]).map(kind => (
              <button key={kind} className="btn ghost" title={KINDS[kind].rule} onClick={() => edit(d => d.rounds.push(blankRound(kind)))}>
                + {KINDS[kind].label}
              </button>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
