// Shows a photo or a clip. On the screen, `playback` lets the quizmaster's buttons drive the clip;
// without it the viewer gets the normal controls.
import { useEffect, useRef } from "react";
import { YOUTUBE_ORIGIN, youtubeEmbed } from "@shared/kopstuk/media";
import type { GameState, Media } from "@shared/kopstuk/types";
import { useResolved } from "../files";

type Playback = GameState["video"];

export function MediaView({ media, playback }: { media: Media; playback?: Playback }) {
  const resolved = useResolved(media.src);
  if (resolved.status !== "ready") return <div className="media media-empty">{resolved.status === "loading" ? "Laden…" : "Bestand niet gevonden"}</div>;
  if (media.kind === "youtube") return <YouTube src={media.src} playback={playback} />;
  if (media.kind === "video") return <Clip url={resolved.url} playback={playback} />;
  return <img className="media" src={resolved.url} alt="" referrerPolicy="no-referrer" />;
}

function Clip({ url, playback }: { url: string; playback?: Playback }) {
  const ref = useRef<HTMLVideoElement>(null);
  const { playing, restart } = playback ?? {};

  useEffect(() => {
    if (restart !== undefined && ref.current) ref.current.currentTime = 0;
  }, [restart]);

  useEffect(() => {
    if (playing) ref.current?.play().catch(error => console.warn("Video kon niet starten", error));
    else if (playing === false) ref.current?.pause();
  }, [playing, restart]);

  return <video ref={ref} className="media" src={url} controls={!playback} playsInline preload="auto" />;
}

function YouTube({ src, playback }: { src: string; playback?: Playback }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const embed = youtubeEmbed(src);
  const { playing, restart } = playback ?? {};

  const command = (func: "playVideo" | "pauseVideo") =>
    ref.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), YOUTUBE_ORIGIN);

  useEffect(() => {
    if (playing !== undefined) command(playing ? "playVideo" : "pauseVideo");
  }, [playing]);

  if (!embed) return <div className="media media-empty">Geen geldige YouTube-link</div>;
  // A new key reloads the player, which starts the clip over; it takes commands once it has loaded.
  return (
    <iframe
      key={restart}
      ref={ref}
      className="media"
      src={playback ? embed : embed.replace("controls=0", "controls=1")}
      title="Video"
      allow="autoplay; encrypted-media; fullscreen"
      referrerPolicy="strict-origin-when-cross-origin"
      onLoad={() => playing && command("playVideo")}
    />
  );
}
