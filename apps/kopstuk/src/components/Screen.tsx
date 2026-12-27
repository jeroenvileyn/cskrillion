// The big screen for the players and the audience: the question, the photos and clips, and every clock.
// It only draws what the quizmaster's page sends; it holds no rules of its own.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { answerValue, currentQuestion, currentRound, eligible, puzzleTiles, secondsLeft } from "@shared/kopstuk/engine";
import type { GameState, Question } from "@shared/kopstuk/types";
import { useLiveGame } from "../live";
import { playCue, playTick, unlockSound } from "../sound";
import { Logo } from "./Logo";
import { MediaView } from "./MediaView";
import { useNow, wholeSeconds } from "./useNow";

export function Screen() {
  const state = useLiveGame();
  const [armed, setArmed] = useState(false);

  if (!armed) {
    return (
      <button
        className="ks-arm"
        onClick={() => {
          unlockSound();
          setArmed(true);
        }}
      >
        <Logo big />
        <span>Klik om het scherm te starten</span>
        <small>Dit zet geluid en video aan. Zet dit venster daarna op je tv of beamer (F11 voor volledig scherm).</small>
      </button>
    );
  }

  if (!state) {
    return (
      <div className="ks-wait">
        <Logo big />
        <p>Wachten op de quizmaster…</p>
        <small>Open dit scherm in dezelfde browser als de pagina van de quizmaster.</small>
      </div>
    );
  }

  return <Live state={state} />;
}

function Live({ state }: { state: GameState }) {
  const round = currentRound(state);
  const q = currentQuestion(state);
  const running = state.clockSince !== null;
  const now = useNow(running);
  const [flash, setFlash] = useState<string | null>(null);
  const cueKind = state.cue?.kind;
  const cueNumber = state.cue?.n ?? 0;
  const lastCue = useRef(cueNumber);
  const lastTick = useRef(-1);

  useEffect(() => {
    if (!cueKind || cueNumber === lastCue.current) return;
    lastCue.current = cueNumber;
    playCue(cueKind);
    setFlash(cueKind);
    const t = setTimeout(() => setFlash(null), 700);
    return () => clearTimeout(t);
  }, [cueKind, cueNumber]);

  // Tick through the last ten seconds of a running clock.
  const left = state.active >= 0 ? wholeSeconds(secondsLeft(state, state.active, now)) : 0;
  useEffect(() => {
    if (running && left <= 10 && left > 0 && left !== lastTick.current) playTick();
    lastTick.current = left;
  }, [running, left]);

  if (!round || !q) return <div className="ks-wait">Deze quiz heeft geen vragen.</div>;

  const players = state.players.map((p, i) => ({ p, i }));
  const inPlay = new Set(eligible(state));
  const winner = state.players.find(p => p.id === state.winner);

  return (
    <div className={`ks-screen kind-${round.kind}${flash ? ` flash-${flash}` : ""}`}>
      <header className="ks-screen-top">
        <Logo />
        <span className="ks-round">
          <b>{round.title}</b>
          <span>
            Vraag {state.question + 1} van {round.questions.length}
          </span>
        </span>
        {round.kind === "series" ? (
          <span className={answerValue(state, 0) ? "ks-worth hot" : "ks-worth"}>{answerValue(state, 0) ? "+10 s" : "geen seconden"}</span>
        ) : (
          <span className="ks-worth">{round.kind === "final" ? "−20 s tegenstander" : round.kind === "memory" ? "10 · 20 · 30 · 40 · 50" : `+${answerValue(state, 0)} s`}</span>
        )}
      </header>

      <main className="ks-stage">
        <Stage state={state} q={q} />
      </main>

      <footer className="ks-podiums">
        {players.map(({ p, i }) => {
          const secs = wholeSeconds(secondsLeft(state, i, now));
          const cls = ["ks-podium", i === state.active && "active", i === state.active && running && "running", !inPlay.has(i) && "out", secs <= 10 && "low"]
            .filter(Boolean)
            .join(" ");
          return (
            <div key={p.id} className={cls}>
              <span className="ks-podium-secs">{secs}</span>
              <span className="ks-podium-name">{p.name}</span>
            </div>
          );
        })}
      </footer>

      {state.phase === "end" && winner && (
        <div className="ks-winner">
          <span className="ks-winner-label">Winnaar</span>
          <span className="ks-winner-name">{winner.name}</span>
        </div>
      )}
    </div>
  );
}

const GROUP_TONES = ["#ffb547", "#4fc3ff", "#ff6f91", "#7be07b"];

function Stage({ state, q }: { state: GameState; q: Question }) {
  const kind = currentRound(state)!.kind;
  const credit = (kind === "gallery" ? q.answers[state.focus]?.media : q.media)?.credit;

  if (kind === "puzzle") {
    const tiles = puzzleTiles(q);
    return (
      <div className="ks-puzzle-wrap">
        <div className="ks-puzzle">
          {tiles.map(({ tile, group }, i) => {
            const found = !!state.found[group];
            const show = found || state.revealed;
            return (
              <span
                key={i}
                className={show ? (found ? "ks-tile found" : "ks-tile given") : "ks-tile"}
                style={show ? ({ "--tone": GROUP_TONES[group % GROUP_TONES.length] } as CSSProperties) : undefined}
              >
                {tile}
              </span>
            );
          })}
        </div>
        <div className="ks-links">
          {q.answers.map((a, i) => (
            <Slot key={i} text={a.text} found={!!state.found[i]} revealed={state.revealed} tone={GROUP_TONES[i % GROUP_TONES.length]} />
          ))}
        </div>
      </div>
    );
  }

  if (kind === "gallery") {
    const current = q.answers[state.focus];
    const done = !!state.found[state.focus];
    return (
      <div className="ks-gallery">
        {state.showPrompt && <h1 className="ks-prompt small">{q.prompt}</h1>}
        {state.revealed ? (
          <div className="ks-gallery-all">
            {q.answers.map((a, i) => (
              <figure key={i} className={state.found[i] ? "found" : "missed"}>
                {a.media && <MediaView media={a.media} />}
                <figcaption>{a.text}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          current && (
            <figure className={done ? "ks-photo found" : "ks-photo"}>
              {current.media && <MediaView media={current.media} />}
              {done && <figcaption>{current.text}</figcaption>}
            </figure>
          )
        )}
        <div className="ks-dots">
          {q.answers.map((_, i) => (
            <i key={i} className={[state.found[i] && "found", i === state.focus && !state.revealed && "now"].filter(Boolean).join(" ")} />
          ))}
        </div>
        {credit && <small className="ks-credit">{credit}</small>}
      </div>
    );
  }

  return (
    <div className="ks-question">
      {state.showPrompt && <h1 className="ks-prompt">{q.prompt}</h1>}
      {q.media && (
        <div className="ks-media-box">
          <MediaView media={q.media} playback={state.video} />
          {credit && <small className="ks-credit">{credit}</small>}
        </div>
      )}
      {(kind !== "series" || state.found[0] || state.revealed) && (
        <div className={`ks-slots n${q.answers.length}`}>
          {q.answers.map((a, i) => (
            <Slot key={i} text={a.text} found={!!state.found[i]} revealed={state.revealed} value={kind === "memory" ? Object.values(state.found[i]?.deltas ?? {})[0] : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}

function Slot({ text, found, revealed, tone, value }: { text: string; found: boolean; revealed: boolean; tone?: string; value?: number }) {
  const cls = found ? "ks-slot found" : revealed ? "ks-slot given" : "ks-slot";
  return (
    <span className={cls} style={tone ? ({ "--tone": tone } as CSSProperties) : undefined}>
      {found || revealed ? text : ""}
      {value ? <b>+{value}</b> : null}
    </span>
  );
}
