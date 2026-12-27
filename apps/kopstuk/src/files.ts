// Photos and clips the user uploads. They live in IndexedDB and a quiz refers to them as "idb:<key>",
// which keeps quizzes small enough for localStorage and for sending to the screen on every move.
import { useEffect, useState } from "react";
import { mediaOf } from "@shared/kopstuk/media";
import { newId } from "@shared/kopstuk/quiz";
import type { Media, Quiz } from "@shared/kopstuk/types";

const DB = "kopstuk";
const FILES = "files";
const PREFIX = "idb:";

const isStored = (src: string) => src.startsWith(PREFIX);
const keyOf = (src: string) => src.slice(PREFIX.length);

let db: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  db ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(FILES);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return db;
}

/** Runs one request and waits until it is really saved. */
async function withFiles<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const tx = (await openDb()).transaction(FILES, mode);
  const req = run(tx.objectStore(FILES));
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

const readFile = (src: string) => withFiles<Blob | undefined>("readonly", s => s.get(keyOf(src)));

async function saveFile(blob: Blob): Promise<string> {
  const key = newId();
  await withFiles("readwrite", s => s.put(blob, key));
  return PREFIX + key;
}

/** Stores an uploaded photo or clip and returns the media that points at it. */
export async function storeUpload(file: File): Promise<Media> {
  const kind = file.type.startsWith("video/") ? "video" : file.type.startsWith("image/") ? "image" : null;
  if (!kind) throw new Error("Kies een foto of een video");
  return { kind, src: await saveFile(file) };
}

/** Deletes uploads that none of these quizzes use any more. */
export async function pruneFiles(quizzes: Quiz[]): Promise<void> {
  const used = new Set(quizzes.flatMap(mediaOf).map(m => m.src));
  const keys = await withFiles("readonly", s => s.getAllKeys());
  for (const key of keys) if (!used.has(PREFIX + String(key))) await withFiles("readwrite", s => s.delete(key));
}

// ---------- showing ----------

const urls = new Map<string, Promise<string>>();

function objectUrl(src: string): Promise<string> {
  let url = urls.get(src);
  if (!url) {
    url = readFile(src).then(blob => {
      if (!blob) throw new Error("Bestand niet gevonden");
      return URL.createObjectURL(blob);
    });
    url.catch(() => urls.delete(src));
    urls.set(src, url);
  }
  return url;
}

export type Resolved = { status: "loading" | "missing" } | { status: "ready"; url: string };

/** An address the browser can show for a media source. */
export function useResolved(src: string): Resolved {
  const [stored, setStored] = useState<{ src: string; result: Resolved } | null>(null);
  useEffect(() => {
    if (!isStored(src)) return;
    let live = true;
    const done = (result: Resolved) => live && setStored({ src, result });
    objectUrl(src).then(
      url => done({ status: "ready", url }),
      () => done({ status: "missing" })
    );
    return () => {
      live = false;
    };
  }, [src]);
  if (!isStored(src)) return { status: "ready", url: src };
  return stored?.src === src ? stored.result : { status: "loading" };
}

// ---------- moving quizzes between browsers ----------

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** A copy with every upload written into it, so the exported file works anywhere. */
export async function inlineFiles(quiz: Quiz): Promise<Quiz> {
  const copy = structuredClone(quiz);
  for (const media of mediaOf(copy)) {
    const blob = isStored(media.src) ? await readFile(media.src) : undefined;
    if (blob) media.src = await toDataUrl(blob);
  }
  return copy;
}

/** The reverse, for an imported quiz: files written into it move to IndexedDB. */
export async function storeInlineFiles(quiz: Quiz): Promise<Quiz> {
  const copy = structuredClone(quiz);
  for (const media of mediaOf(copy)) {
    if (media.src.startsWith("data:")) media.src = await saveFile(await (await fetch(media.src)).blob());
  }
  return copy;
}
