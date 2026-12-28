// One Race Condition run in the browser: which puzzle, how it's going, and saving the daily so it can be resumed.
import { clock, firstTime } from "@core/session";
import { todayKey } from "@shared/daily";
import { modeLabel } from "@shared/games";
import { dailyPuzzle, practicePuzzle, puzzleNumber, type Mode } from "@shared/race-condition/daily";
import { isDone, MAX_SCORE, score, squares, type Play } from "@shared/race-condition/play";
import { run, switches } from "@shared/race-condition/rules";
import { par } from "@shared/race-condition/solver";

export interface GameState {
  mode: Mode;
  daily: boolean;
  day: string;
  play: Play;
  /** Playing time in ms, not counting time away from the page. */
  elapsed: number;
  /** Fewest switches the player has solved it with, not counting runs with hints: those give away the shortest schedule. */
  best?: number;
  /** Set when an already solved puzzle is played again for fewer switches. The first score stands. */
  rematch?: GameState;
}

export { clock, prefersStill } from "@core/session";
/** Opens the rules by themselves once. */
export const firstVisit = () => firstTime("racecondition:rules-seen");

const storeKey = (day: string, mode: Mode) => `racecondition:daily:${day}:${mode}`;
const count = (n: unknown) => (typeof n === "number" && n > 0 && Number.isFinite(n) ? n : 0);

/** Today's daily as it stands, whether or not it has been started. */
export function loadDaily(mode: Mode, day = todayKey()): GameState {
  const puzzle = dailyPuzzle(mode, day);
  let saved: { order?: unknown; help?: unknown; elapsed?: unknown; best?: unknown } = {};
  try {
    saved = (JSON.parse(localStorage.getItem(storeKey(day, mode)) ?? "{}") as typeof saved | null) ?? {};
  } catch {
    /* unreadable: start over */
  }
  const turns = Array.isArray(saved.order) ? saved.order.filter((t): t is number => Number.isInteger(t)) : [];
  const order = turns.slice(0, run(puzzle, turns).length - 1);
  const game: GameState = { mode, daily: true, day, play: { puzzle, order, help: Math.floor(count(saved.help)) }, elapsed: count(saved.elapsed) };
  if (isDone(game.play)) game.best = count(saved.best) || undefined;
  return game;
}

export function newPractice(mode: Mode): GameState {
  return { mode, daily: false, day: todayKey(), play: { puzzle: practicePuzzle(mode), order: [], help: 0 }, elapsed: 0 };
}

/** The same puzzle again, to solve it with fewer switches. */
export function newRematch(game: GameState): GameState {
  const first = game.rematch ?? game;
  return { ...first, daily: false, play: { ...first.play, order: [], help: 0 }, elapsed: 0, best: undefined, rematch: first };
}

/** Call when a game is solved: fills in `best`, and passes a better rematch on to the original. */
export function finish(game: GameState): GameState {
  if (game.play.help > 0) return game;
  const best = switches(game.play.order);
  if (!game.rematch) return { ...game, best };
  return { ...game, best, rematch: { ...game.rematch, best: Math.min(game.rematch.best ?? Infinity, best) } };
}

export function saveGame(game: GameState): void {
  const daily = game.rematch ?? game;
  if (!daily.daily) return;
  const { order, help } = daily.play;
  try {
    localStorage.setItem(storeKey(daily.day, daily.mode), JSON.stringify({ order, help, elapsed: daily.elapsed, best: daily.best }));
  } catch {
    /* storage blocked: the game still works, it just won't resume */
  }
}

export function statusOf(game: GameState): "new" | "started" | "done" {
  if (isDone(game.play)) return "done";
  return game.elapsed > 0 || game.play.order.length > 0 ? "started" : "new";
}

export function rankFor(points: number): string {
  if (points >= 100) return "Deterministic";
  if (points >= 80) return "Mostly thread-safe";
  if (points >= 60) return "Added a sleep(100)";
  if (points >= 40) return "Works on my machine";
  return "Heisenbug. It's gone now.";
}

export function shareText(game: GameState): string {
  const label = modeLabel("race-condition", game.mode);
  const best = game.best ?? switches(game.play.order);
  const least = par(game.play.puzzle);
  const lines = [
    game.daily ? `Race Condition #${puzzleNumber(game.day)} · ${label}` : `Race Condition (practice) · ${label}`,
    squares(game.play),
    `${score(game.play)}/${MAX_SCORE} · ${clock(game.elapsed)} · ${best} switches${game.best === least ? " 👑" : ""}`
  ];
  if (typeof location !== "undefined" && location.protocol.startsWith("http")) lines.push(location.origin + location.pathname);
  return lines.join("\n");
}

export const MODE_TONE: Record<Mode, string> = { fork: "junior", pool: "copy", mutex: "root" };
