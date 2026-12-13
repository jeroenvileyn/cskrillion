// Request/response shapes of the scoreboard API (worker/).
import type { Mode } from "./daily";

export interface SubmitScoreRequest {
  /** Random id kept in the player's browser; never shown to other players. */
  clientId: string;
  nickname: string;
  mode: Mode;
  /** The player's local date of the daily, YYYY-MM-DD. */
  day: string;
  /** Accepted answer per round (canonical name), null for a timeout. */
  answers: (string | null)[];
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
  mode: Mode;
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
  mode: Mode;
  players: number;
  entries: AllTimeEntry[];
  you: AllTimeEntry | null;
}

export interface ApiError {
  error: string;
  /** Machine-readable reason, e.g. "nickname_taken". */
  code?: string;
}
