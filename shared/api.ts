// Request/response shapes of the scoreboard API (worker/), shared by every game.
import type { GameId } from "./games";

export interface SubmitScoreRequest {
  /** Random id kept in the player's browser; never shown to other players. */
  clientId: string;
  nickname: string;
  game: GameId;
  /** One of the game's modes, e.g. "cyber" or "security". */
  mode: string;
  /** The player's local date of the daily, YYYY-MM-DD. */
  day: string;
  /** What the player did, in the game's own format; the server re-scores it. */
  answers: unknown;
}

export interface SubmitScoreResponse {
  points: number;
  squares: string;
  rank: number;
  players: number;
  /** True when this browser had already submitted this daily (the first submission stands). */
  duplicate: boolean;
}

export interface NicknameRequest {
  clientId: string;
  nickname: string;
}

export interface DailyEntry {
  rank: number;
  nickname: string;
  points: number;
  squares: string;
  you: boolean;
}

export interface DailyBoard {
  kind: "daily";
  game: GameId;
  mode: string;
  day: string;
  players: number;
  entries: DailyEntry[];
  /** Your row, when you played but aren't in the top entries. */
  you: DailyEntry | null;
}

export interface AllTimeEntry {
  rank: number;
  nickname: string;
  points: number;
  games: number;
  best: number;
  you: boolean;
}

export interface AllTimeBoard {
  kind: "alltime";
  game: GameId;
  mode: string;
  players: number;
  entries: AllTimeEntry[];
  you: AllTimeEntry | null;
}

export interface ApiError {
  error: string;
  /** Machine-readable reason, e.g. "nickname_taken". */
  code?: string;
}
