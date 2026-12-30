// Which rule to play: one per mode per day, walking through all of them so nothing repeats until every rule has been used.
import { addDays, cyclePick, daysBetween, puzzleNumber as dayNumber, todayKey } from "../daily";
import { GAMES } from "../games";
import { makePuzzle, type Puzzle } from "./puzzle";
import { rulesOf, type Mode, type Rule } from "./rules";

const LAUNCH = GAMES.firewall.launchDay;
/** Practice stays away from the dailies of this many days around today. */
const KEEP_CLEAR = 7;

export function puzzleNumber(day?: string): number {
  return dayNumber(LAUNCH, day);
}

function dailyRule(mode: Mode, day: string): Rule {
  return cyclePick(rulesOf(mode), 1, daysBetween(LAUNCH, day), `firewall-${mode}`)[0]!;
}

export const dailyPuzzle = (mode: Mode, day: string): Puzzle => makePuzzle(mode, dailyRule(mode, day), `${mode}|${day}`);

export function practicePuzzle(mode: Mode, rand: () => number = Math.random, today = todayKey()): Puzzle {
  const taken = new Set(Array.from({ length: KEEP_CLEAR + 2 }, (_, i) => dailyRule(mode, addDays(today, i - 1))));
  const pool = rulesOf(mode).filter(r => !taken.has(r));
  return makePuzzle(mode, pool[Math.floor(rand() * pool.length)]!, `practice|${rand()}`);
}
