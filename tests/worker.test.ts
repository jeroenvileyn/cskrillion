// Scoreboard API tests: the real handler on an in-memory SQLite database shaped like Cloudflare D1.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it } from "vitest";
import type { AllTimeBoard, DailyBoard, SubmitScoreResponse } from "../shared/api";
import { dailyPrompts, type Mode } from "../shared/edge-case/daily";
import { bugLines, dailySnippets } from "../shared/spot-the-bug/daily";
import { handle, type Database, type Env, type Statement } from "../worker/app";

function d1(db: DatabaseSync): Database {
  const statement = (sql: string, values: unknown[]): Statement => ({
    bind: (...v) => statement(sql, v),
    first: async <T>() => (db.prepare(sql).get(...(values as never[])) as T | undefined) ?? null,
    all: async <T>() => ({ results: db.prepare(sql).all(...(values as never[])) as T[] }),
    run: async () => db.prepare(sql).run(...(values as never[]))
  });
  return { prepare: sql => statement(sql, []) };
}

const NOW = Date.parse("2026-12-14T12:00:00Z");
const DAY = "2026-12-14";
const ALICE = "11111111-1111-4111-8111-111111111111";
const BOB = "22222222-2222-4222-8222-222222222222";
const CAROL = "33333333-3333-4333-8333-333333333333";

let env: Env;
beforeEach(() => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8"));
  env = { DB: d1(db), ALLOWED_ORIGINS: "https://example.com" };
});

function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}, now = NOW) {
  return handle(
    new Request(`https://api.test${path}`, {
      method,
      headers: { "Content-Type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body)
    }),
    env,
    now
  );
}

/** Answers for the day: the Zero-Day answer for the first `zeros` rounds, the first Hello World answer after that. */
function answers(mode: Mode, zeros: number): (string | null)[] {
  return dailyPrompts(mode, DAY).map((p, i) => (i < zeros ? p.tiers.zero : p.tiers.hello[0]!).split("|")[0]!);
}

const submit = (clientId: string, nickname: string, body: Partial<{ mode: Mode; day: string; answers: (string | null)[] }> = {}) =>
  call("POST", "/api/scores", { clientId, nickname, game: "edge-case", mode: "cyber", day: DAY, answers: answers("cyber", 1), ...body });

describe("POST /api/scores", () => {
  it("re-scores the answers on the server", async () => {
    const res = await submit(ALICE, "Alice", { answers: answers("cyber", 2) });
    expect(res.status).toBe(200);
    const data = (await res.json()) as SubmitScoreResponse;
    expect(data.points).toBe(2 * 100 + 5 * 10);
    expect(data.squares).toBe("🟥🟥⬜⬜⬜⬜⬜");
    expect(data).toMatchObject({ rank: 1, players: 1, duplicate: false });
  });

  it("gives nothing for answers that aren't on the list or are typos", async () => {
    const list = answers("cyber", 0);
    list[0] = "definitely not an answer";
    list[1] = (list[1] as string).slice(0, -1) + "x"; // a typo: the browser always sends the canonical name
    list[2] = null;
    const data = (await (await submit(ALICE, "Alice", { answers: list })).json()) as SubmitScoreResponse;
    expect(data.points).toBe(4 * 10);
  });

  it("keeps the first submission of a daily", async () => {
    await submit(ALICE, "Alice", { answers: answers("cyber", 0) });
    const data = (await (await submit(ALICE, "Alice", { answers: answers("cyber", 7) })).json()) as SubmitScoreResponse;
    expect(data).toMatchObject({ points: 70, duplicate: true });
  });

  it("rejects a nickname another player owns, in any spelling", async () => {
    await submit(ALICE, "Neo");
    const res = await submit(BOB, "n.e.o");
    expect(res.status).toBe(409);
    expect(await res.json()).toMatchObject({ code: "nickname_taken" });
  });

  it("rejects invalid nicknames", async () => {
    for (const nickname of ["x", "way too long nickname here", "<script>", "sh1thead"]) {
      expect((await submit(ALICE, nickname)).status, nickname).toBe(400);
    }
  });

  it("only accepts the current daily", async () => {
    expect((await submit(ALICE, "Alice", { day: "2026-12-10" })).status).toBe(400);
    expect((await submit(ALICE, "Alice", { day: "2026-12-15" })).status).toBe(200); // ahead of UTC (e.g. Asia)
    expect((await submit(ALICE, "Alice", { day: "2026-12-16" })).status).toBe(400);
  });

  it("validates the request", async () => {
    expect((await submit("not-a-uuid", "Alice")).status).toBe(400);
    expect((await submit(ALICE, "Alice", { mode: "chess" as Mode })).status).toBe(400);
    expect((await submit(ALICE, "Alice", { answers: ["a", "b"] })).status).toBe(400);
  });

  it("rate-limits writes per IP", async () => {
    env.WRITES_PER_HOUR = "2";
    expect((await submit(ALICE, "Alice")).status).toBe(200);
    expect((await submit(BOB, "Bob")).status).toBe(200);
    expect((await submit(CAROL, "Carol")).status).toBe(429);
  });
});

describe("POST /api/nickname", () => {
  it("renames a player, and frees the old name", async () => {
    await submit(ALICE, "Alice");
    const res = await call("POST", "/api/nickname", { clientId: ALICE, nickname: "Trinity" });
    expect(await res.json()).toEqual({ nickname: "Trinity" });
    expect((await call("POST", "/api/nickname", { clientId: BOB, nickname: "alice" })).status).toBe(200);
  });
});

describe("GET /api/leaderboard", () => {
  beforeEach(async () => {
    await submit(ALICE, "Alice", { answers: answers("cyber", 3) });
    await submit(BOB, "Bob", { answers: answers("cyber", 3) });
    await submit(CAROL, "Carol", { answers: answers("cyber", 1) });
  });

  it("ranks today's players with ties and marks you", async () => {
    const res = await call("GET", `/api/leaderboard?mode=cyber&day=${DAY}`, undefined, { "X-Client-Id": CAROL });
    const board = (await res.json()) as DailyBoard;
    expect(board.players).toBe(3);
    expect(board.entries.map(e => [e.rank, e.nickname, e.points, e.you])).toEqual([
      [1, "Alice", 340, false],
      [1, "Bob", 340, false],
      [3, "Carol", 160, true]
    ]);
    expect(board.you).toBeNull(); // already in the list
  });

  it("keeps modes and days apart", async () => {
    const other = (await (await call("GET", `/api/leaderboard?mode=software&day=${DAY}`)).json()) as DailyBoard;
    expect(other.players).toBe(0);
    const before = (await (await call("GET", "/api/leaderboard?mode=cyber&day=2026-12-13")).json()) as DailyBoard;
    expect(before.entries).toEqual([]);
  });

  it("totals all-time scores", async () => {
    const tomorrow = NOW + 86400000;
    const day2 = "2026-12-15";
    const a2 = dailyPrompts("cyber", day2).map(p => p.tiers.hello[0]!.split("|")[0]!);
    await call("POST", "/api/scores", { clientId: CAROL, nickname: "Carol", game: "edge-case", mode: "cyber", day: day2, answers: a2 }, {}, tomorrow);

    const board = (await (await call("GET", "/api/leaderboard?mode=cyber&day=all")).json()) as AllTimeBoard;
    expect(board.entries.map(e => [e.rank, e.nickname, e.points, e.games, e.best])).toEqual([
      [1, "Alice", 340, 1, 340],
      [1, "Bob", 340, 1, 340],
      [3, "Carol", 230, 2, 160]
    ]);
  });

  it("rejects bad parameters", async () => {
    expect((await call("GET", "/api/leaderboard?mode=cyber&day=yesterday")).status).toBe(400);
    expect((await call("GET", "/api/leaderboard?mode=nope&day=all")).status).toBe(400);
  });
});

describe("Spot the Bug", () => {
  const right = (mode: "security" | "logic" | "mixed") => dailySnippets(mode, DAY).map(s => [bugLines(s)[0]!]);
  const wrongLine = (mode: "security" | "logic" | "mixed", i: number) => {
    const s = dailySnippets(mode, DAY)[i]!;
    return [1, 2, 3, 4, 5].find(n => !bugLines(s).includes(n))!;
  };
  const spot = (clientId: string, nickname: string, mode: string, answers: unknown) =>
    call("POST", "/api/scores", { clientId, nickname, game: "spot-the-bug", mode, day: DAY, answers });

  it("scores clicks on the server", async () => {
    const clicks = right("security");
    clicks[0] = [wrongLine("security", 0), ...clicks[0]!]; // second try
    clicks[1] = [wrongLine("security", 1), wrongLine("security", 1), wrongLine("security", 1)]; // missed
    const data = (await (await spot(ALICE, "Alice", "security", clicks)).json()) as SubmitScoreResponse;
    expect(data.points).toBe(50 + 0 + 3 * 100);
    expect(data.squares).toBe("🟨🟥🟩🟩🟩");
  });

  it("rejects more than three clicks on a snippet", async () => {
    const clicks = right("logic").map((c, i) => (i === 0 ? [wrongLine("logic", 0), wrongLine("logic", 0), wrongLine("logic", 0), ...c] : c));
    expect((await spot(ALICE, "Alice", "logic", clicks)).status).toBe(400); // more than three clicks is not a real game
  });

  it("keeps games apart on the scoreboard", async () => {
    await submit(ALICE, "Alice", { answers: answers("cyber", 3) });
    await spot(BOB, "Bob", "mixed", right("mixed"));
    const board = (await (await call("GET", `/api/leaderboard?game=spot-the-bug&mode=mixed&day=${DAY}`)).json()) as DailyBoard;
    expect(board.entries.map(e => [e.nickname, e.points])).toEqual([["Bob", 500]]);
    const edge = (await (await call("GET", `/api/leaderboard?game=edge-case&mode=cyber&day=${DAY}`)).json()) as DailyBoard;
    expect(edge.entries.map(e => e.nickname)).toEqual(["Alice"]);
  });

  it("rejects modes from another game and bad answers", async () => {
    expect((await spot(ALICE, "Alice", "cyber", right("security"))).status).toBe(400);
    expect((await spot(ALICE, "Alice", "security", ["a", "b", "c", "d", "e"])).status).toBe(400);
    expect((await spot(ALICE, "Alice", "security", right("security").slice(1))).status).toBe(400);
    expect((await call("POST", "/api/scores", { clientId: ALICE, nickname: "Alice", game: "chess", mode: "x", day: DAY, answers: [] })).status).toBe(400);
  });
});

describe("CORS", () => {
  it("allows only configured origins", async () => {
    const ok = await call("GET", "/api/health", undefined, { Origin: "https://example.com" });
    expect(ok.headers.get("Access-Control-Allow-Origin")).toBe("https://example.com");
    const other = await call("GET", "/api/health", undefined, { Origin: "https://evil.test" });
    expect(other.headers.get("Access-Control-Allow-Origin")).toBeNull();
  });

  it("answers preflight requests", async () => {
    const res = await call("OPTIONS", "/api/scores", undefined, { Origin: "https://example.com" });
    expect(res.status).toBe(204);
    expect(res.headers.get("Access-Control-Allow-Headers")).toContain("X-Client-Id");
  });
});
