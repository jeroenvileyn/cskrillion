// What the quizmaster sees of the photos and clips, with the buttons that drive the clip on the screen.
import { playVideo, restartVideo, setFocus } from "@shared/kopstuk/engine";
import type { GameState, Question } from "@shared/kopstuk/types";
import type { Act } from "../live";
import { MediaView } from "./MediaView";

export function HostMedia({ state, question, act }: { state: GameState; question: Question; act: Act }) {
  const photos = question.answers.some(a => a.media);
  if (photos) {
    return (
      <div className="ks-thumbs">
        {question.answers.map((a, i) => (
          <button key={i} aria-current={i === state.focus ? "true" : undefined} title={`Toon foto ${i + 1} op het scherm`} onClick={() => act(s => setFocus(s, i))}>
            {a.media ? <MediaView media={a.media} /> : <span className="media-empty">Geen foto</span>}
          </button>
        ))}
      </div>
    );
  }

  const { media } = question;
  if (!media) return null;
  if (media.kind === "image") {
    return (
      <div className="ks-preview">
        <MediaView media={media} />
      </div>
    );
  }
  const { playing } = state.video;
  return (
    <div className="ks-actions ks-video-controls">
      <span>🎬 Video op het grote scherm</span>
      <button className="btn primary" onClick={() => act(s => playVideo(s, !playing))}>
        {playing ? "Pauzeer video" : "Speel video"}
      </button>
      <button className="btn ghost" onClick={() => act(restartVideo)}>
        Opnieuw
      </button>
    </div>
  );
}
