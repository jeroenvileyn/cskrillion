// One Merge Conflict run in the browser: which board, how it's going, and saving the daily so it can be resumed.
import { todayKey } from "@shared/daily";
import { modeLabel } from "@shared/games";
import { playMoves, type Move } from "@shared/merge-conflict/board";
import { dailyBoard, practiceBoard, puzzleNumber, type Mode } from "@shared/merge-conflict/daily";
import { isDone, MAX_SCORE, score, squares, type Play } from "@shared/merge-conflict/play";

export interface GameState {
  mode: Mode;
  daily: boolean;
  day: string;
  play: Play;
  /** Playing time in ms, not counting time away from the page. */
  elapsed: number;
}

const storeKey = (day: string, mode: Mode) => `mergeconflict:daily:${day}:${mode}`;
const RULES_SEEN = "mergeconflict:rules-seen";

const isMove = (m: unknown): m is Move =>
  typeof m === "object" && m !== null && Number.isInteger((m as Move).from) && Number.isInteger((m as Move).to);
const count = (n: unknown) => (typeof n === "number" && n > 0 && Number.isFinite(n) ? n : 0);

/** Today's daily as it stands, whether or not it has been started. */
export function loadDaily(mode: Mode, day = todayKey()): GameState {
  const start = dailyBoard(mode, day);
  let saved: { moves?: unknown; help?: unknown; elapsed?: unknown } = {};
  try {
    saved = (JSON.parse(localStorage.getItem(storeKey(day, mode)) ?? "{}") as typeof saved | null) ?? {};
  } catch {
    /* unreadable: start over */
  }
  const moves = Array.isArray(saved.moves) ? saved.moves.filter(isMove) : [];
  const legal = moves.slice(0, playMoves(start, moves).length - 1);
  return { mode, daily: true, day, play: { start, moves: legal, help: Math.floor(count(saved.help)) }, elapsed: count(saved.elapsed) };
}

export function newPractice(mode: Mode): GameState {
  return { mode, daily: false, day: todayKey(), play: { start: practiceBoard(mode), moves: [], help: 0 }, elapsed: 0 };
}

export function saveGame(game: GameState): void {
  if (!game.daily) return;
  const { moves, help } = game.play;
  try {
    localStorage.setItem(storeKey(game.day, game.mode), JSON.stringify({ moves, help, elapsed: game.elapsed }));
  } catch {
    /* storage blocked: the game still works, it just won't resume */
  }
}

export function statusOf(game: GameState): "new" | "started" | "done" {
  if (isDone(game.play)) return "done";
  return game.elapsed > 0 || game.play.moves.length > 0 ? "started" : "new";
}

/** True the first time only, to open the rules by themselves once. */
export function firstVisit(): boolean {
  try {
    if (localStorage.getItem(RULES_SEEN)) return false;
    localStorage.setItem(RULES_SEEN, "1");
    return true;
  } catch {
    return false;
  }
}

export function clock(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function rankFor(points: number): string {
  if (points >= 100) return "Clean merge";
  if (points >= 80) return "Fast-forwarded";
  if (points >= 60) return "Rebased twice";
  if (points >= 40) return "git push --force";
  return "It merged. Don't ask how.";
}

export function shareText(game: GameState): string {
  const label = modeLabel("merge-conflict", game.mode);
  const lines = [
    game.daily ? `Merge Conflict #${puzzleNumber(game.day)} · ${label}` : `Merge Conflict (practice) · ${label}`,
    squares(game.play),
    `${score(game.play)}/${MAX_SCORE} · ${clock(game.elapsed)}`
  ];
  if (typeof location !== "undefined" && location.protocol.startsWith("http")) lines.push(location.origin + location.pathname);
  return lines.join("\n");
}

export const MODE_TONE: Record<Mode, string> = { hotfix: "junior", feature: "senior", monorepo: "root" };

export function prefersStill(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
