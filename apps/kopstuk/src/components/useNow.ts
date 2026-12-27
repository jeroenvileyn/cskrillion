import { useEffect, useState } from "react";

const REFRESH_MS = 100;

/** The current time, refreshed a few times a second while `live` is true. */
export function useNow(live: boolean): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setNow(Date.now()), REFRESH_MS);
    return () => clearInterval(id);
  }, [live]);
  return now;
}

/** Seconds as the players see them: rounded up, so 0 means really empty. */
export const wholeSeconds = (seconds: number) => Math.ceil(seconds);
