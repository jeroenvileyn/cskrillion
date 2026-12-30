// One Firewall run in the browser: which puzzle, how it's going, and saving the daily so it can be resumed.
import { clock, firstTime } from "@core/session";
import { todayKey } from "@shared/daily";
import { dailyPuzzle, practicePuzzle, puzzleNumber } from "@shared/firewall/daily";
import { isPacketId } from "@shared/firewall/packets";
import { isDone, MAX_SCORE, newPlay, score, squares, type Guess, type Play } from "@shared/firewall/play";
import { makePuzzle, TESTS } from "@shared/firewall/puzzle";
import { rulesOf, type Mode } from "@shared/firewall/rules";
import { modeLabel } from "@shared/games";

export interface GameState {
  mode: Mode;
  daily: boolean;
  day: string;
  play: Play;
  /** Playing time in ms, not counting time away from the page. */
  elapsed: number;
}

export { clock, prefersStill } from "@core/session";
/** Opens the rules by themselves once. */
export const firstVisit = () => firstTime("firewall:rules-seen");

const storeKey = (day: string, mode: Mode) => `firewall:daily:${day}:${mode}`;
const count = (n: unknown) => (typeof n === "number" && n > 0 && Number.isFinite(n) ? n : 0);

/** Today's daily as it stands, whether or not it has been started. */
export function loadDaily(mode: Mode, day = todayKey()): GameState {
  let puzzle = dailyPuzzle(mode, day);
  let saved: { rule?: unknown; probes?: unknown; hints?: unknown; guesses?: unknown; locked?: unknown; elapsed?: unknown } = {};
  try {
    saved = (JSON.parse(localStorage.getItem(storeKey(day, mode)) ?? "{}") as typeof saved | null) ?? {};
  } catch {
    /* unreadable: start over */
  }
  // A started daily keeps its rule, even if an update has changed which rule belongs to this day.
  if (typeof saved.rule === "string" && saved.rule !== puzzle.rule.key) {
    const rule = rulesOf(mode).find(r => r.key === saved.rule);
    if (rule) puzzle = makePuzzle(mode, rule, puzzle.seed);
    else saved = {};
  }
  const play = newPlay(puzzle);
  if (Array.isArray(saved.probes)) play.probes = [...new Set(saved.probes.filter(isPacketId))].filter(id => !puzzle.examples.includes(id));
  play.hints = Math.min(Math.floor(count(saved.hints)), puzzle.rule.hints.length);
  if (Array.isArray(saved.guesses) && saved.guesses.length === TESTS) {
    play.guesses = saved.guesses.map((g): Guess => (g === 0 || g === 1 ? g : null));
    play.locked = saved.locked === true && !play.guesses.includes(null);
  }
  return { mode, daily: true, day, play, elapsed: count(saved.elapsed) };
}

export function newPractice(mode: Mode): GameState {
  return { mode, daily: false, day: todayKey(), play: newPlay(practicePuzzle(mode)), elapsed: 0 };
}

export function saveGame(game: GameState): void {
  if (!game.daily) return;
  const { puzzle, probes, hints, guesses, locked } = game.play;
  try {
    localStorage.setItem(storeKey(game.day, game.mode), JSON.stringify({ rule: puzzle.rule.key, probes, hints, guesses, locked, elapsed: game.elapsed }));
  } catch {
    /* storage blocked: the game still works, it just won't resume */
  }
}

export function statusOf(game: GameState): "new" | "started" | "done" {
  if (isDone(game.play)) return "done";
  return game.elapsed > 0 || game.play.probes.length > 0 ? "started" : "new";
}

export function rankFor(right: number, points: number): string {
  if (right === 5) return points === 100 ? "You read its mind" : points >= 70 ? "Rule cracked" : "Cracked, by brute force";
  if (right === 4) return "So close to root";
  if (right === 3) return "Partially patched";
  return "Connection refused";
}

const packets = (n: number) => `${n} ${n === 1 ? "packet" : "packets"}`;

export function shareText(game: GameState): string {
  const label = modeLabel("firewall", game.mode);
  const lines = [
    game.daily ? `Firewall #${puzzleNumber(game.day)} · ${label}` : `Firewall (practice) · ${label}`,
    squares(game.play),
    `${score(game.play)}/${MAX_SCORE} · ${packets(game.play.probes.length)} sent · ${clock(game.elapsed)}`
  ];
  if (typeof location !== "undefined" && location.protocol.startsWith("http")) lines.push(location.origin + location.pathname);
  return lines.join("\n");
}

export const MODE_TONE: Record<Mode, string> = { home: "junior", office: "copy", bank: "fire" };
