// Client for the scoreboard API (worker/). Without VITE_API_URL the game runs without a scoreboard.
import type { AllTimeBoard, ApiError, DailyBoard, SubmitScoreRequest, SubmitScoreResponse } from "../shared/api";
import type { GameId } from "../shared/games";

const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

export const scoreboardEnabled = API_URL !== "";

export class ApiFailure extends Error {
  constructor(message: string, readonly code?: string, readonly status?: number) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
      signal: AbortSignal.timeout(10000)
    });
  } catch {
    throw new ApiFailure("The scoreboard is unreachable right now.", "offline");
  }
  const data = (await res.json().catch(() => ({}))) as T | ApiError;
  if (!res.ok) {
    const err = data as ApiError;
    throw new ApiFailure(err.error ?? `Scoreboard error (${res.status}).`, err.code, res.status);
  }
  return data as T;
}

export function submitScore(body: SubmitScoreRequest): Promise<SubmitScoreResponse> {
  return request("/api/scores", { method: "POST", body: JSON.stringify(body) });
}

export function changeNickname(clientId: string, nickname: string): Promise<{ nickname: string }> {
  return request("/api/nickname", { method: "POST", body: JSON.stringify({ clientId, nickname }) });
}

export function fetchDailyBoard(game: GameId, mode: string, day: string, clientId: string): Promise<DailyBoard> {
  return request(`/api/leaderboard?game=${game}&mode=${mode}&day=${day}`, { headers: { "X-Client-Id": clientId } });
}

export function fetchAllTimeBoard(game: GameId, mode: string, clientId: string): Promise<AllTimeBoard> {
  return request(`/api/leaderboard?game=${game}&mode=${mode}&day=all`, { headers: { "X-Client-Id": clientId } });
}
