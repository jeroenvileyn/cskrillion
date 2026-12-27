// What counts as a usable photo or clip address. Quizzes can come from someone else's file,
// so nothing reaches the page unless it passes here.
import type { Media, Quiz } from "./types";

export const YOUTUBE_ORIGIN = "https://www.youtube-nocookie.com";

const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtube-nocookie.com"]);
const VIDEO_FILE = /\.(mp4|webm|ogv|ogg|mov|m4v)$/i;
const STORED_FILE = /^idb:[\w-]+$/;
const INLINE_FILE = /^data:(image|video)\/[\w.+-]+[;,]/;

function parseWebUrl(src: string): URL | null {
  try {
    const url = new URL(src);
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

/** Web addresses, files kept in this browser, and inline images or clips. Nothing else, so no javascript: or data:text/html. */
export function isAllowedSrc(src: string): boolean {
  return STORED_FILE.test(src) || INLINE_FILE.test(src) || parseWebUrl(src) !== null;
}

/** The embed address of a YouTube link, or null. Only the video id and start time are taken from the link. */
export function youtubeEmbed(src: string): string | null {
  const url = parseWebUrl(src);
  if (!url || !YOUTUBE_HOSTS.has(url.hostname)) return null;
  const id = url.searchParams.get("v") ?? url.pathname.split("/").filter(Boolean).at(-1) ?? "";
  if (!/^[\w-]{11}$/.test(id)) return null;
  const params = new URLSearchParams({ enablejsapi: "1", controls: "0", rel: "0" });
  const start = parseInt(url.searchParams.get("t") ?? url.searchParams.get("start") ?? "", 10);
  if (start > 0) params.set("start", String(start));
  return `${YOUTUBE_ORIGIN}/embed/${id}?${params}`;
}

/** Works out what a pasted address is, or null when it can't be used. */
export function mediaFromUrl(text: string): Media | null {
  const src = text.trim();
  const url = parseWebUrl(src);
  if (!url) return null;
  if (youtubeEmbed(src)) return { kind: "youtube", src };
  return { kind: VIDEO_FILE.test(url.pathname) ? "video" : "image", src };
}

/** Every photo and clip in a quiz. */
export function mediaOf(quiz: Quiz): Media[] {
  return quiz.rounds
    .flatMap(r => r.questions)
    .flatMap(q => [q.media, ...q.answers.map(a => a.media)])
    .filter(m => m !== undefined);
}
