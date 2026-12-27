import { blankAnswer, blankQuestion } from "@shared/kopstuk/quiz";
import { KINDS, type Question, type Round } from "@shared/kopstuk/types";
import { MediaField } from "./MediaField";

/** Changes a draft in place; the editor takes care of copying and saving. */
type Change<T> = (change: (draft: T) => void) => void;

interface RoundProps {
  round: Round;
  onChange: Change<Round>;
  onMoveUp?: () => void;
  onRemove: () => void;
  onError: (message: string) => void;
}

export function RoundEditor({ round, onChange, onMoveUp, onRemove, onError }: RoundProps) {
  const info = KINDS[round.kind];
  return (
    <details className="ks-card ks-round-editor">
      <summary>
        <b>{round.title || info.label}</b> <span className="muted small">{info.label} · {round.questions.length} vragen</span>
      </summary>
      <p className="muted small">{info.rule}</p>
      <label className="ks-field">
        <span>Titel van de ronde</span>
        <input value={round.title} maxLength={40} onChange={e => onChange(d => void (d.title = e.target.value))} />
      </label>

      {round.questions.map((question, i) => (
        <QuestionEditor
          key={question.id}
          number={i + 1}
          kind={round.kind}
          question={question}
          onChange={change => onChange(d => change(d.questions.find(q => q.id === question.id)!))}
          onRemove={() => onChange(d => d.questions.splice(i, 1))}
          onError={onError}
        />
      ))}

      <div className="ks-actions">
        <button className="btn primary" onClick={() => onChange(d => d.questions.push(blankQuestion(round.kind)))}>
          + Vraag
        </button>
        <span className="ks-spacer" />
        {onMoveUp && (
          <button className="btn ghost" onClick={onMoveUp}>
            ↑ Ronde naar boven
          </button>
        )}
        <button className="btn ghost" onClick={onRemove}>
          Verwijder ronde
        </button>
      </div>
    </details>
  );
}

interface QuestionProps {
  number: number;
  kind: Round["kind"];
  question: Question;
  onChange: Change<Question>;
  onRemove: () => void;
  onError: (message: string) => void;
}

function QuestionEditor({ number, kind, question, onChange, onRemove, onError }: QuestionProps) {
  return (
    <fieldset className="ks-question-editor">
      <legend>Vraag {number}</legend>
      <label className="ks-field">
        <span>{kind === "gallery" ? "Thema" : "Vraag"}</span>
        <input value={question.prompt} maxLength={300} onChange={e => onChange(d => void (d.prompt = e.target.value))} />
      </label>
      {kind !== "gallery" && kind !== "puzzle" && <MediaField media={question.media} onChange={media => onChange(d => void (d.media = media))} onError={onError} />}

      <span className="ks-label">{question.answers.length === 1 ? "Antwoord" : "Antwoorden"}</span>
      {question.answers.map((answer, i) => (
        <div key={i} className="ks-answer-editor">
          <div className="ks-row">
            <input
              value={answer.text}
              maxLength={120}
              placeholder={kind === "puzzle" ? `Verband ${i + 1}` : `Antwoord ${i + 1}`}
              aria-label={`Antwoord ${i + 1}`}
              onChange={e => onChange(d => void (d.answers[i]!.text = e.target.value))}
            />
            {question.answers.length > 1 && (
              <button className="btn ghost ks-mini" aria-label={`Verwijder antwoord ${i + 1}`} onClick={() => onChange(d => d.answers.splice(i, 1))}>
                ✕
              </button>
            )}
          </div>
          {answer.tiles && (
            <div className="ks-tile-inputs">
              {answer.tiles.map((tile, t) => (
                <input
                  key={t}
                  value={tile}
                  maxLength={30}
                  placeholder={`Woord ${t + 1}`}
                  aria-label={`Woord ${t + 1} van verband ${i + 1}`}
                  onChange={e => onChange(d => void (d.answers[i]!.tiles![t] = e.target.value))}
                />
              ))}
            </div>
          )}
          {kind === "gallery" && <MediaField media={answer.media} onChange={media => onChange(d => void (d.answers[i]!.media = media))} onError={onError} />}
        </div>
      ))}

      <div className="ks-actions">
        {kind !== "series" && (
          <button className="btn ghost" onClick={() => onChange(d => d.answers.push(blankAnswer(kind)))}>
            + Antwoord
          </button>
        )}
        <span className="ks-spacer" />
        <button className="btn ghost" onClick={onRemove}>
          Verwijder vraag
        </button>
      </div>
    </fieldset>
  );
}
