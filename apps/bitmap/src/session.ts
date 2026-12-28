// One Bitmap run in the browser: which picture, how it's going, the saved dailies and the gallery.
import { clock } from "@core/session";
import { todayKey } from "@shared/daily";
import { modeLabel } from "@shared/games";
import { helpScore, helpSquares, MAX_SCORE } from "@shared/help";
import { dailyPicture, pictureById, practicePicture, puzzleNumber, type Mode } from "@shared/bitmap/daily";
import { isSolved, type Cell } from "@shared/bitmap/logic";
import { blank, puzzleOf, type Puzzle } from "@shared/bitmap/play";
import type { Picture } from "@shared/bitmap/types";

export interface GameState {
  mode: Mode;
  daily: boolean;
  day: string;
  picture: Picture;
  puzzle: Puzzle;
  cells: Cell[];
  /** Hints used. */
  help: number;
  /** Playing time in ms, not counting time away from the page. */
  elapsed: number;
}

const storeKey = (day: string, mode: Mode) => `bitmap:daily:${day}:${mode}`;
const GALLERY = "bitmap:gallery";

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked: the game still works, it just won't be remembered */
  }
}

const count = (n: unknown) => (typeof n === "number" && n > 0 && Number.isFinite(n) ? n : 0);

function fresh(mode: Mode, daily: boolean, day: string, picture: Picture): GameState {
  const puzzle = puzzleOf(picture);
  return { mode, daily, day, picture, puzzle, cells: blank(puzzle.size), help: 0, elapsed: 0 };
}

/** Today's daily as it stands, whether or not it has been started. */
export function loadDaily(mode: Mode, day = todayKey()): GameState {
  const saved = read(storeKey(day, mode)) as { picture?: unknown; cells?: unknown; help?: unknown; elapsed?: unknown } | null;
  // Adding pictures reshuffles the dailies: a day that was started keeps the picture it was started with.
  const picture = pictureById(saved?.picture);
  const game = fresh(mode, true, day, picture ?? dailyPicture(mode, day));
  if (!picture || typeof saved?.cells !== "string" || saved.cells.length !== game.cells.length || !/^[012]*$/.test(saved.cells)) return game;
  return { ...game, cells: [...saved.cells].map(c => Number(c) as Cell), help: Math.floor(count(saved.help)), elapsed: count(saved.elapsed) };
}

export const newPractice = (mode: Mode): GameState => fresh(mode, false, todayKey(), practicePicture(mode, gallery()));

export function saveGame(game: GameState): void {
  if (game.daily) write(storeKey(game.day, game.mode), { picture: game.picture.id, cells: game.cells.join(""), help: game.help, elapsed: game.elapsed });
}

export const isDone = (game: GameState) => isSolved(game.cells, game.puzzle.clues, game.puzzle.size);

export function statusOf(game: GameState): "new" | "started" | "done" {
  if (isDone(game)) return "done";
  return game.elapsed > 0 || game.cells.some(Boolean) ? "started" : "new";
}

/** Ids of every picture solved in this browser. */
export function gallery(): Set<string> {
  const saved = read(GALLERY);
  return new Set(Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : []);
}

export function addToGallery(id: string): void {
  write(GALLERY, [...gallery().add(id)]);
}

/** Never names the picture: that would spoil it for whoever reads it. */
export function shareText(game: GameState): string {
  const label = `${modeLabel("bitmap", game.mode)} ${game.puzzle.size}×${game.puzzle.size}`;
  const lines = [
    game.daily ? `Bitmap #${puzzleNumber(game.day)} · ${label}` : `Bitmap (practice) · ${label}`,
    helpSquares(game.help),
    `${helpScore(game.help)}/${MAX_SCORE} · ${clock(game.elapsed)}`
  ];
  if (typeof location !== "undefined" && location.protocol.startsWith("http")) lines.push(location.origin + location.pathname);
  return lines.join("\n");
}
