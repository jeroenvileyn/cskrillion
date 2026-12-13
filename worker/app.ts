// Scoreboard API. Runs as a Cloudflare Worker (worker/index.ts) backed by a D1 database.
// Written against a minimal database interface so tests can run it on node:sqlite.
import type {
  AllTimeBoard, AllTimeEntry, ApiError, DailyBoard, DailyEntry, NicknameRequest, SubmitScoreRequest, SubmitScoreResponse
} from "../shared/api";
import { addDays, isDayKey, puzzleNumber, utcDayKey } from "../shared/daily";
import { GAMES, isGameId, isGameMode, type GameId } from "../shared/games";
import { checkNickname } from "../shared/nickname";
import { scoreSubmission } from "../shared/scorers";

// ---------- minimal D1-compatible interface ----------
export interface Statement {
  bind(...values: unknown[]): Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface Database {
  prepare(sql: string): Statement;
}

export interface Env {
  DB: Database;
  /** Comma-separated origins allowed to call the API, e.g. "https://example.com,http://localhost:5173". "*" allows any. */
  ALLOWED_ORIGINS?: string;
  /** Writes (score submissions + nickname changes) per IP per hour. Default 30. */
  WRITES_PER_HOUR?: string;
}

const TOP = 50;
const MAX_BODY = 4096;
const CLIENT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ---------- helpers ----------
function corsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get("Origin");
  const allowed = (env.ALLOWED_ORIGINS ?? "").split(",").map(s => s.trim()).filter(Boolean);
  const ok = origin && (allowed.includes("*") || allowed.includes(origin));
  return ok
    ? {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, X-Client-Id",
        "Access-Control-Max-Age": "86400",
        Vary: "Origin"
      }
    : { Vary: "Origin" };
}

function json(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra }
  });
}

const fail = (status: number, error: string, code?: string) => json({ error, code } satisfies ApiError, status);

async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > MAX_BODY) throw new HttpError(413, "Request too large.");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "Invalid JSON.");
  }
}

class HttpError extends Error {
  constructor(readonly status: number, message: string, readonly code?: string) {
    super(message);
  }
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}

/** Throws 429 once an IP has made too many writes this hour. */
async function rateLimit(request: Request, env: Env, now: number): Promise<void> {
  const limit = Number(env.WRITES_PER_HOUR ?? 30) || 30;
  const ip = request.headers.get("CF-Connecting-IP") ?? "local";
  const hour = Math.floor(now / 3600000);
  const bucket = (await sha256(`${ip}|${hour}`)).slice(0, 32);
  const row = await env.DB.prepare(
    `INSERT INTO rate_limits (bucket, count, expires_at) VALUES (?, 1, ?)
     ON CONFLICT(bucket) DO UPDATE SET count = count + 1 RETURNING count`
  ).bind(bucket, (hour + 2) * 3600000).first<{ count: number }>();
  if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM rate_limits WHERE expires_at < ?").bind(now).run();
  if ((row?.count ?? 0) > limit) throw new HttpError(429, "Too many requests. Try again later.", "rate_limited");
}

function requireClientId(value: unknown): string {
  if (typeof value !== "string" || !CLIENT_ID.test(value)) throw new HttpError(400, "Missing or invalid client id.");
  return value.toLowerCase();
}

/** Creates the player or renames them. Throws 409 if another player has the nickname. */
async function claimNickname(env: Env, clientId: string, raw: unknown, now: number): Promise<string> {
  const check = checkNickname(raw);
  if (!check.ok) throw new HttpError(400, check.reason, "nickname_invalid");
  const owner = await env.DB.prepare("SELECT client_id FROM players WHERE nickname_key = ?").bind(check.key).first<{ client_id: string }>();
  if (owner && owner.client_id !== clientId) throw new HttpError(409, "That nickname is taken.", "nickname_taken");
  try {
    await env.DB.prepare(
      `INSERT INTO players (client_id, nickname, nickname_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(client_id) DO UPDATE SET nickname = excluded.nickname, nickname_key = excluded.nickname_key, updated_at = excluded.updated_at`
    ).bind(clientId, check.nickname, check.key, now, now).run();
  } catch {
    throw new HttpError(409, "That nickname is taken.", "nickname_taken"); // lost a race for the same name
  }
  return check.nickname;
}

/** Only today's daily can be submitted. "Today" depends on the player's time zone, so allow UTC ±1 day. */
function requireCurrentDay(game: GameId, day: unknown, now: number): string {
  if (!isDayKey(day)) throw new HttpError(400, "Invalid day.");
  const utc = utcDayKey(new Date(now));
  if (day < addDays(utc, -1) || day > addDays(utc, 1) || puzzleNumber(GAMES[game].launchDay, day) < 1) {
    throw new HttpError(400, "That daily is closed.", "day_closed");
  }
  return day;
}

function requireGame(game: unknown): GameId {
  if (!isGameId(game)) throw new HttpError(400, "Unknown game.");
  return game;
}

function requireMode(game: GameId, mode: unknown): string {
  if (!isGameMode(game, mode)) throw new HttpError(400, "Invalid mode.");
  return mode;
}

/** Standard competition ranking (1, 2, 2, 4) over rows sorted best first. */
function withRanks<T extends { points: number }>(rows: T[]): (T & { rank: number })[] {
  let rank = 0;
  return rows.map((row, i) => {
    if (i === 0 || row.points !== rows[i - 1]!.points) rank = i + 1;
    return { ...row, rank };
  });
}

// ---------- routes ----------
async function submitScore(request: Request, env: Env, now: number): Promise<Response> {
  const body = (await readJson(request)) as Partial<SubmitScoreRequest>;
  const clientId = requireClientId(body.clientId);
  const game = requireGame(body.game);
  const mode = requireMode(game, body.mode);
  const day = requireCurrentDay(game, body.day, now);
  const scored = scoreSubmission(game, mode, day, body.answers);
  if (!scored) throw new HttpError(400, "Invalid answers.");
  await rateLimit(request, env, now);
  await claimNickname(env, clientId, body.nickname, now);

  const inserted = await env.DB.prepare(
    `INSERT INTO scores (game, day, mode, client_id, points, squares, highlights, answers, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING RETURNING points`
  ).bind(game, day, mode, clientId, scored.points, scored.squares, scored.highlights,
    JSON.stringify(scored.stored), now).first<{ points: number }>();

  const mine = await env.DB.prepare("SELECT points, squares FROM scores WHERE game = ? AND day = ? AND mode = ? AND client_id = ?")
    .bind(game, day, mode, clientId).first<{ points: number; squares: string }>();
  const stats = await env.DB.prepare(
    "SELECT COUNT(*) AS players, SUM(CASE WHEN points > ? THEN 1 ELSE 0 END) AS better FROM scores WHERE game = ? AND day = ? AND mode = ?"
  ).bind(mine!.points, game, day, mode).first<{ players: number; better: number }>();

  return json({
    points: mine!.points,
    squares: mine!.squares,
    rank: (stats?.better ?? 0) + 1,
    players: stats?.players ?? 1,
    duplicate: !inserted
  } satisfies SubmitScoreResponse);
}

async function setNickname(request: Request, env: Env, now: number): Promise<Response> {
  const body = (await readJson(request)) as Partial<NicknameRequest>;
  const clientId = requireClientId(body.clientId);
  await rateLimit(request, env, now);
  const nickname = await claimNickname(env, clientId, body.nickname, now);
  return json({ nickname });
}

async function dailyBoard(env: Env, game: GameId, mode: string, day: string, clientId: string | null): Promise<DailyBoard> {
  const { results } = await env.DB.prepare(
    `SELECT p.nickname, s.points, s.squares, s.client_id = ? AS you
     FROM scores s JOIN players p ON p.client_id = s.client_id
     WHERE s.game = ? AND s.day = ? AND s.mode = ? ORDER BY s.points DESC, s.created_at ASC LIMIT ?`
  ).bind(clientId ?? "", game, day, mode, TOP).all<{ nickname: string; points: number; squares: string; you: number }>();
  const entries: DailyEntry[] = withRanks(results).map(r => ({ ...r, you: !!r.you }));
  const total = await env.DB.prepare("SELECT COUNT(*) AS n FROM scores WHERE game = ? AND day = ? AND mode = ?").bind(game, day, mode).first<{ n: number }>();

  let you: DailyEntry | null = null;
  if (clientId && !entries.some(e => e.you)) {
    const mine = await env.DB.prepare(
      `SELECT p.nickname, s.points, s.squares FROM scores s JOIN players p ON p.client_id = s.client_id
       WHERE s.game = ? AND s.day = ? AND s.mode = ? AND s.client_id = ?`
    ).bind(game, day, mode, clientId).first<{ nickname: string; points: number; squares: string }>();
    if (mine) {
      const better = await env.DB.prepare("SELECT COUNT(*) AS n FROM scores WHERE game = ? AND day = ? AND mode = ? AND points > ?")
        .bind(game, day, mode, mine.points).first<{ n: number }>();
      you = { ...mine, rank: (better?.n ?? 0) + 1, you: true };
    }
  }
  return { kind: "daily", game, mode, day, players: total?.n ?? 0, entries, you };
}

async function allTimeBoard(env: Env, game: GameId, mode: string, clientId: string | null): Promise<AllTimeBoard> {
  const { results } = await env.DB.prepare(
    `SELECT p.nickname, SUM(s.points) AS points, COUNT(*) AS games, MAX(s.points) AS best, s.client_id = ? AS you
     FROM scores s JOIN players p ON p.client_id = s.client_id
     WHERE s.game = ? AND s.mode = ? GROUP BY s.client_id ORDER BY points DESC, MIN(s.created_at) ASC LIMIT ?`
  ).bind(clientId ?? "", game, mode, TOP).all<{ nickname: string; points: number; games: number; best: number; you: number }>();
  const entries: AllTimeEntry[] = withRanks(results).map(r => ({ ...r, you: !!r.you }));
  const total = await env.DB.prepare("SELECT COUNT(DISTINCT client_id) AS n FROM scores WHERE game = ? AND mode = ?").bind(game, mode).first<{ n: number }>();

  let you: AllTimeEntry | null = null;
  if (clientId && !entries.some(e => e.you)) {
    const mine = await env.DB.prepare(
      `SELECT p.nickname, SUM(s.points) AS points, COUNT(*) AS games, MAX(s.points) AS best
       FROM scores s JOIN players p ON p.client_id = s.client_id WHERE s.game = ? AND s.mode = ? AND s.client_id = ? GROUP BY s.client_id`
    ).bind(game, mode, clientId).first<{ nickname: string; points: number; games: number; best: number }>();
    if (mine) {
      const better = await env.DB.prepare(
        "SELECT COUNT(*) AS n FROM (SELECT SUM(points) AS t FROM scores WHERE game = ? AND mode = ? GROUP BY client_id) WHERE t > ?"
      ).bind(game, mode, mine.points).first<{ n: number }>();
      you = { ...mine, rank: (better?.n ?? 0) + 1, you: true };
    }
  }
  return { kind: "alltime", game, mode, players: total?.n ?? 0, entries, you };
}

async function leaderboard(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  // Older Edge Case builds didn't send ?game=.
  const game = requireGame(url.searchParams.get("game") ?? "edge-case");
  const mode = requireMode(game, url.searchParams.get("mode"));
  const header = request.headers.get("X-Client-Id");
  const clientId = header && CLIENT_ID.test(header) ? header.toLowerCase() : null;
  const day = url.searchParams.get("day");
  if (day === "all") return json(await allTimeBoard(env, game, mode, clientId));
  if (!isDayKey(day)) throw new HttpError(400, "Invalid day.");
  return json(await dailyBoard(env, game, mode, day, clientId));
}

export async function handle(request: Request, env: Env, now = Date.now()): Promise<Response> {
  const cors = corsHeaders(request, env);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

  let response: Response;
  try {
    const { pathname } = new URL(request.url);
    if (request.method === "GET" && pathname === "/api/health") response = json({ ok: true });
    else if (request.method === "GET" && pathname === "/api/leaderboard") response = await leaderboard(request, env);
    else if (request.method === "POST" && pathname === "/api/scores") response = await submitScore(request, env, now);
    else if (request.method === "POST" && pathname === "/api/nickname") response = await setNickname(request, env, now);
    else response = fail(404, "Not found.");
  } catch (err) {
    if (err instanceof HttpError) response = fail(err.status, err.message, err.code);
    else {
      console.error(err);
      response = fail(500, "Something went wrong.");
    }
  }
  for (const [k, v] of Object.entries(cors)) response.headers.set(k, v);
  return response;
}
