// Which picture to play: one per size per day, walking through the pool so nothing repeats until it's used up.
import { addDays, cyclePick, daysBetween, puzzleNumber as dayNumber, todayKey } from "../daily";
import { GAMES } from "../games";
import { ICONS } from "./pictures/icons";
import { POSTERS } from "./pictures/posters";
import { SPRITES } from "./pictures/sprites";
import type { Picture } from "./types";

export type Mode = "icon" | "sprite" | "poster";
export const MODE_KEYS: readonly Mode[] = ["icon", "sprite", "poster"];
export const PICTURES: Record<Mode, readonly Picture[]> = { icon: ICONS, sprite: SPRITES, poster: POSTERS };
export const SIZES: Record<Mode, number> = { icon: 5, sprite: 10, poster: 15 };

export const pictureById = (id: unknown): Picture | undefined =>
  MODE_KEYS.flatMap(mode => PICTURES[mode]).find(p => p.id === id);

const LAUNCH = GAMES.bitmap.launchDay;
/** Practice keeps away from the dailies of today and this many days after it. */
const SPOILER_DAYS = 7;

export function puzzleNumber(day?: string): number {
  return dayNumber(LAUNCH, day);
}

export function dailyPicture(mode: Mode, day: string): Picture {
  return cyclePick(PICTURES[mode], 1, daysBetween(LAUNCH, day), `bitmap-${mode}`)[0]!;
}

/** A picture to practise on: one that hasn't been solved yet if there is any, and never an upcoming daily. */
export function practicePicture(mode: Mode, solved: ReadonlySet<string>, today = todayKey(), rand: () => number = Math.random): Picture {
  const soon = new Set(Array.from({ length: SPOILER_DAYS + 1 }, (_, i) => dailyPicture(mode, addDays(today, i)).id));
  const pool = PICTURES[mode].filter(p => !soon.has(p.id));
  const fresh = pool.filter(p => !solved.has(p.id));
  const from = fresh.length ? fresh : pool;
  return from[Math.floor(rand() * from.length)]!;
}
