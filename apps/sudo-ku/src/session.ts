// One Sudo Ku run in the browser: which puzzle, how it's going, and saving the daily so it can be resumed.
import { clock, firstTime } from "@core/session";
import { todayKey } from "@shared/daily";
import { modeLabel } from "@shared/games";
import { dailyPuzzle, practicePuzzle, puzzleNumber, type Mode } from "@shared/sudo-ku/daily";
import { full } from "@shared/sudo-ku/grid";
import { isDone, isUntouched, MAX_SCORE, newPlay, score, squares, type Play } from "@shared/sudo-ku/play";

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
export const firstVisit = () => firstTime("sudoku:rules-seen");

const storeKey = (day: string, mode: Mode) => `sudoku:daily:${day}:${mode}`;
const count = (n: unknown) => (typeof n === "number" && n > 0 && Number.isFinite(n) ? n : 0);

/** Today's daily as it stands, whether or not it has been started. */
export function loadDaily(mode: Mode, day = todayKey()): GameState {
  const play = newPlay(dailyPuzzle(mode, day));
  let saved: { known?: unknown; on?: unknown; help?: unknown; elapsed?: unknown } = {};
  try {
    saved = (JSON.parse(localStorage.getItem(storeKey(day, mode)) ?? "{}") as typeof saved | null) ?? {};
  } catch {
    /* unreadable: start over */
  }
  const { size, clue, solution } = play.puzzle;
  const digits = (text: unknown) => (typeof text === "string" && text.length === clue.length && /^[0-7]+$/.test(text) ? [...text].map(Number) : null);
  const known = digits(saved.known);
  const on = digits(saved.on);
  if (known && on) {
    const k = known.map((v, i) => (v & full(size)) | clue[i]!);
    play.marks = { known: k, on: on.map((v, i) => (v & k[i]! & ~clue[i]!) | (solution[i]! & clue[i]!)) };
  }
  return { mode, daily: true, day, play: { ...play, help: Math.floor(count(saved.help)) }, elapsed: count(saved.elapsed) };
}

export function newPractice(mode: Mode): GameState {
  return { mode, daily: false, day: todayKey(), play: newPlay(practicePuzzle(mode)), elapsed: 0 };
}

export function saveGame(game: GameState): void {
  if (!game.daily) return;
  const { marks, help } = game.play;
  try {
    localStorage.setItem(storeKey(game.day, game.mode), JSON.stringify({ known: marks.known.join(""), on: marks.on.join(""), help, elapsed: game.elapsed }));
  } catch {
    /* storage blocked: the game still works, it just won't resume */
  }
}

export function statusOf(game: GameState): "new" | "started" | "done" {
  if (isDone(game.play)) return "done";
  return game.elapsed > 0 || !isUntouched(game.play) ? "started" : "new";
}

export function rankFor(points: number): string {
  if (points >= 100) return "uid 0: you are root";
  if (points >= 80) return "In the sudoers file";
  if (points >= 60) return "Group member";
  if (points >= 40) return "chmod 777, fixed it";
  return "This incident will be reported.";
}

export function shareText(game: GameState): string {
  const label = modeLabel("sudo-ku", game.mode);
  const lines = [
    game.daily ? `Sudo Ku #${puzzleNumber(game.day)} · ${label}` : `Sudo Ku (practice) · ${label}`,
    squares(game.play),
    `${score(game.play)}/${MAX_SCORE} · ${clock(game.elapsed)}`
  ];
  if (typeof location !== "undefined" && location.protocol.startsWith("http")) lines.push(location.origin + location.pathname);
  return lines.join("\n");
}

export const MODE_TONE: Record<Mode, string> = { guest: "junior", user: "sudo", root: "root" };
