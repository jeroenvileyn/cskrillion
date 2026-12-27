import { describe, expect, it } from "vitest";
import * as k from "../shared/kopstuk/engine";
import { isAllowedSrc, mediaFromUrl, mediaOf, youtubeEmbed } from "../shared/kopstuk/media";
import { blankQuiz, playable, readQuiz } from "../shared/kopstuk/quiz";
import { SAMPLE_QUIZ } from "../shared/kopstuk/sample";
import type { GameState, RoundKind } from "../shared/kopstuk/types";

const T0 = 1_000_000;
const start = () => k.newGame(SAMPLE_QUIZ, ["An", "Bo", "Cas"], T0);
const at = (kind: RoundKind) => k.goTo(start(), SAMPLE_QUIZ.rounds.findIndex(r => r.kind === kind), 0, T0);
const seconds = (s: GameState) => s.players.map(p => p.seconds);

describe("clock", () => {
  it("takes time from the active player only, and stops on demand", () => {
    const s = k.stopClock(k.startClock(at("keys"), T0), T0 + 5000);
    expect(seconds(s)).toEqual([55, 60, 60]);
    expect(s.clockSince).toBeNull();
  });

  it("keeps running for the next player after a pass", () => {
    const s = k.stopClock(k.pass(k.startClock(at("keys"), T0), T0 + 5000), T0 + 8000);
    expect(seconds(s)).toEqual([55, 57, 60]);
  });

  it("stops at zero", () => {
    const s = k.tick(k.startClock(at("keys"), T0), T0 + 61_000);
    expect(seconds(s)[0]).toBe(0);
    expect(s.cue?.kind).toBe("timeout");
    expect(k.startClock(s, T0)).toBe(s);
  });

  it("never adds time when the viewer's clock lags behind", () => {
    expect(k.secondsLeft(k.startClock(at("keys"), T0), 0, T0 - 500)).toBe(60);
  });

  it("does not run in a series", () => {
    expect(k.startClock(at("series"), T0).clockSince).toBeNull();
  });
});

describe("scoring", () => {
  it("pays every third question in a series and goes round the table", () => {
    let s = start();
    for (let i = 0; i < 3; i++) {
      expect(s.active).toBe(i);
      s = k.nextQuestion(k.markCorrect(s, 0, T0), T0);
    }
    expect(seconds(s)).toEqual([60, 60, 70]);
  });

  it.each([["keys", 20], ["puzzle", 30], ["gallery", 15]] as const)("pays %s answers %i seconds", (kind, value) => {
    expect(seconds(k.markCorrect(at(kind), 1, T0))[0]).toBe(60 + value);
  });

  it("pays memory answers more the later they are found", () => {
    const s = [4, 0, 2].reduce((g, i) => k.markCorrect(g, i, T0), at("memory"));
    expect(seconds(s)[0]).toBe(60 + 10 + 20 + 30);
  });

  it("counts an answer once and can take it back", () => {
    const s = k.markCorrect(at("keys"), 0, T0);
    expect(k.markCorrect(s, 0, T0)).toBe(s);
    expect(seconds(k.unmark(s, 0))).toEqual([60, 60, 60]);
  });

  it("stops the clock once everything is found", () => {
    const s = [0, 1, 2].reduce((g, i) => k.markCorrect(g, i, T0), k.startClock(at("puzzle"), T0));
    expect(s.clockSince).toBeNull();
  });

  it("starts a new question with whoever is behind and hasn't started yet", () => {
    let s = k.adjust(at("keys"), at("keys").players[0]!.id, 0);
    s = k.adjust(s, s.players[2]!.id, -10);
    s = k.nextQuestion(s, T0);
    expect(s.active).toBe(2);
    expect(k.nextQuestion(s, T0).active).toBe(1);
  });
});

describe("gallery", () => {
  it("moves on to the next open photo", () => {
    const s = k.markCorrect(at("gallery"), 0, T0);
    expect(s.focus).toBe(1);
    const skipped = k.skipPhoto(s);
    expect(skipped.focus).toBe(2);
    expect(skipped.active).toBe(s.active);
  });
});

describe("final", () => {
  it("is between the two leaders and takes time off the opponent", () => {
    let s = start();
    s = k.adjust(s, s.players[1]!.id, 30);
    s = k.adjust(s, s.players[2]!.id, 10);
    s = k.goTo(s, SAMPLE_QUIZ.rounds.length - 1, 0, T0);
    expect(k.eligible(s)).toEqual([1, 2]);
    expect(s.active).toBe(2);
    expect(seconds(k.markCorrect(s, 0, T0))).toEqual([60, 70, 70]);
    expect(k.pass(s, T0).active).toBe(1);
  });

  it("ends when a clock is empty, and undoing restores the exact score", () => {
    let s = at("final");
    s = k.adjust(s, s.finalists[1]!, -45);
    s = k.setActive(s, 0, T0);
    const won = k.markCorrect(s, 0, T0);
    expect(won).toMatchObject({ phase: "end", winner: s.finalists[0] });
    const undone = k.unmark(won, 0);
    expect(undone.phase).toBe("play");
    expect(seconds(undone)).toEqual(seconds(s));
  });

  it("is lost by running out of time", () => {
    const s = at("final");
    expect(k.tick(k.startClock(s, T0), T0 + 99_000).winner).toBe(s.finalists[1]);
  });
});

it("gives each question's cues a new number, so the screen never misses one", () => {
  const first = k.markCorrect(start(), 0, T0);
  const second = k.markCorrect(k.nextQuestion(first, T0), 0, T0);
  expect(second.cue!.n).toBeGreaterThan(first.cue!.n);
});

it("shuffles puzzle tiles the same way every time", () => {
  const q = SAMPLE_QUIZ.rounds.find(r => r.kind === "puzzle")!.questions[0]!;
  expect(k.puzzleTiles(q)).toEqual(k.puzzleTiles(q));
  expect(new Set(k.puzzleTiles(q).map(t => t.tile)).size).toBe(12);
});

describe("quiz files", () => {
  it("survives a round trip", () => {
    const read = readQuiz(JSON.parse(JSON.stringify(SAMPLE_QUIZ)));
    expect(read.rounds.map(r => r.questions.length)).toEqual(SAMPLE_QUIZ.rounds.map(r => r.questions.length));
    expect(mediaOf(read)).toEqual(mediaOf(SAMPLE_QUIZ));
  });

  it.each([null, [], {}, { title: "x", rounds: [{ kind: "constructor", title: "", questions: [] }] }])("rejects %j", value => {
    expect(() => readQuiz(value)).toThrow();
  });

  it("rejects media with a dangerous address and drops unknown fields", () => {
    const quiz = (src: string) => ({ title: "x", evil: 1, rounds: [{ kind: "series", title: "r", questions: [{ prompt: "p", media: { kind: "image", src }, answers: [{ text: "a" }] }] }] });
    expect(() => readQuiz(quiz("javascript:alert(1)"))).toThrow();
    expect(readQuiz(quiz("https://example.com/a.jpg"))).not.toHaveProperty("evil");
  });

  it("leaves out unfinished questions when playing", () => {
    expect(playable(blankQuiz()).rounds).toEqual([]);
    expect(playable(SAMPLE_QUIZ)).toEqual(SAMPLE_QUIZ);
  });
});

describe("media links", () => {
  it.each(["https://www.youtube.com/watch?v=abcdefghijk&t=12s", "https://youtu.be/abcdefghijk?t=12", "https://youtube.com/shorts/abcdefghijk?t=12"])("embeds %s", url => {
    expect(youtubeEmbed(url)).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk\?.*start=12$/);
    expect(mediaFromUrl(url)?.kind).toBe("youtube");
  });

  it("only embeds real YouTube addresses", () => {
    expect(youtubeEmbed("https://evil.example/youtube.com/watch?v=abcdefghijk")).toBeNull();
  });

  it("tells photos and clips apart and refuses the rest", () => {
    expect(mediaFromUrl("https://a.be/x.webm?y=1")?.kind).toBe("video");
    expect(mediaFromUrl("https://a.be/x")?.kind).toBe("image");
    expect(mediaFromUrl("javascript:alert(1)")).toBeNull();
    expect(isAllowedSrc("data:text/html,<script>")).toBe(false);
    expect(isAllowedSrc("data:image/png;base64,AA")).toBe(true);
  });
});
