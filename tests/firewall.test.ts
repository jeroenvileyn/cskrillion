// Firewall: the rule lists, the packets to predict, scoring, and what the texts claim.
import { describe, expect, it } from "vitest";
import { addDays, daysBetween } from "../shared/daily";
import { GAMES } from "../shared/games";
import { dailyPuzzle, practicePuzzle } from "../shared/firewall/daily";
import { PACKETS, packetId, packetName, packetOf } from "../shared/firewall/packets";
import { FREE_PROBES, isDone, lockIn, newPlay, pot, predict, rightCount, rulesLeft, score, seenBy, send, squares, startPredicting, takeHint, testsOf, type Play } from "../shared/firewall/play";
import { botProbes, makePuzzle, testPackets } from "../shared/firewall/puzzle";
import { fitting, MODE_KEYS, rulesOf, type Mode } from "../shared/firewall/rules";

const rule = (mode: Mode, key: string) => rulesOf(mode).find(r => r.key === key)!;
const blocked = (mode: Mode, key: string, packet: [number, number, number]) => rule(mode, key).blocks[packetId([packet[0], packet[1], packet[2] - 1])] === 1;
const answer = (play: Play, wrong = 0): Play =>
  lockIn(testsOf(play).reduce((p, id, i) => predict(p, i, (i < wrong ? 1 - p.puzzle.rule.blocks[id]! : p.puzzle.rule.blocks[id]!) as 0 | 1), startPredicting(play)));

describe("packets", () => {
  it("numbers every packet", () => {
    for (let id = 0; id < PACKETS; id++) expect(packetId(packetOf(id))).toBe(id);
    expect(packetName(packetId([0, 2, 6]))).toBe("red triangle, port 7");
  });
});

describe("rules", () => {
  it("do what their text says", () => {
    expect(rule("home", "p>5").text).toBe("Blocks a packet if it's on a port above 5.");
    expect([blocked("home", "p>5", [0, 0, 5]), blocked("home", "p>5", [0, 0, 6])]).toEqual([false, true]);
    expect([blocked("home", "!c0", [0, 0, 1]), blocked("home", "!c0", [1, 0, 1])]).toEqual([false, true]);
    expect(rule("office", "c0&peven").text).toBe("Blocks a packet if it's red, and also on an even port.");
    expect([blocked("office", "c0&peven", [0, 0, 2]), blocked("office", "c0&peven", [0, 0, 3]), blocked("office", "c0&peven", [1, 0, 2])]).toEqual([true, false, false]);
    expect([blocked("office", "c0|peven", [0, 0, 3]), blocked("office", "c0|peven", [1, 0, 2]), blocked("office", "c0|peven", [1, 0, 3])]).toEqual([true, true, false]);
    const key = "c0?podd:peven";
    expect(rule("bank", key).text).toContain("other way round");
    expect([blocked("bank", key, [0, 0, 1]), blocked("bank", key, [0, 0, 2]), blocked("bank", key, [1, 0, 1]), blocked("bank", key, [1, 0, 2])]).toEqual([true, false, false, true]);
  });

  it.each(MODE_KEYS)("%s: every rule is different, balanced, and has hints that are true", mode => {
    const rules = rulesOf(mode);
    expect(new Set(rules.map(r => r.key)).size).toBe(rules.length);
    expect(new Set(rules.map(r => r.text)).size).toBe(rules.length);
    expect(new Set(rules.map(r => r.blocks.join(""))).size).toBe(rules.length);
    for (const r of rules) {
      const n = r.blocks.reduce((a, b) => a + b, 0);
      expect(n).toBeGreaterThanOrEqual(PACKETS / 8);
      expect(n).toBeLessThanOrEqual((PACKETS * 3) / 4);
      expect(r.hints.length).toBeGreaterThan(0);
      // A property the rule ignores really makes no difference, and one it looks at sometimes does.
      for (const attr of [0, 1, 2] as const) {
        let matters = false;
        for (let id = 0; id < PACKETS && !matters; id++) {
          const p = packetOf(id);
          const base = packetId([attr === 0 ? 0 : p[0], attr === 1 ? 0 : p[1], attr === 2 ? 0 : p[2]]);
          matters = r.blocks[id] !== r.blocks[base];
        }
        expect(matters, `${r.key} ${attr}`).toBe(r.attrs.includes(attr));
      }
    }
  });
});

describe.each(MODE_KEYS)("%s puzzles", mode => {
  const puzzles = rulesOf(mode)
    .filter((_, i, all) => i % Math.ceil(all.length / 75) === 0)
    .map((r, i) => makePuzzle(mode, r, `test${i}`));

  it("start with one packet that passes and one that's blocked", () => {
    for (const p of puzzles) expect(p.examples.map(id => p.rule.blocks[id])).toEqual([0, 1]);
  });

  it("ask for five different, unseen packets, two or three of them blocked", () => {
    for (const p of puzzles) {
      const tests = testPackets(p);
      expect(new Set([...tests, ...p.examples]).size).toBe(7);
      expect([2, 3]).toContain(tests.reduce((n, id) => n + p.rule.blocks[id]!, 0));
    }
  });

  it("swap a packet the player has sent for one that behaves the same", () => {
    for (const p of puzzles) {
      const tests = testPackets(p);
      const others = testPackets(p, tests);
      expect(others.some(id => tests.includes(id))).toBe(false);
      expect(others.map(id => p.rule.blocks[id])).toEqual(tests.map(id => p.rule.blocks[id]));
      expect(testPackets(p, [tests[0]!]).slice(1)).toEqual(tests.slice(1));
    }
  });

  it("catch nearly every wrong rule with those five", () => {
    const left = puzzles.reduce((n, p) => n + fitting(rulesOf(mode), p.rule, testPackets(p)).length - 1, 0) / puzzles.length;
    expect(left / rulesOf(mode).length).toBeLessThan(0.02);
  });

  it("can be proven within the free packets", () => {
    for (const p of puzzles) expect(botProbes(p)).toBeLessThanOrEqual(FREE_PROBES[mode]);
  });
});

describe("dailies", () => {
  const { launchDay } = GAMES.firewall;
  it.each(MODE_KEYS)("%s: the same for everyone, and no repeats until every rule is used", mode => {
    const total = Math.min(rulesOf(mode).length, 120);
    const days = Array.from({ length: total }, (_, i) => dailyPuzzle(mode, addDays(launchDay, i)));
    expect(new Set(days.map(p => p.rule.key)).size).toBe(total);
    expect(dailyPuzzle(mode, launchDay)).toEqual(days[0]);
    expect(daysBetween(launchDay, addDays(launchDay, 3))).toBe(3);
  });

  it("practice never gives away today's rule or next week's", () => {
    const coming = Array.from({ length: 8 }, (_, i) => dailyPuzzle("home", addDays(launchDay, i)).rule.key);
    for (let i = 0; i < 200; i++) expect(coming).not.toContain(practicePuzzle("home", Math.random, launchDay).rule.key);
  });
});

describe("playing", () => {
  const start = () => newPlay(makePuzzle("home", rule("home", "c0"), "x"));
  const others = (play: Play) => Array.from({ length: PACKETS }, (_, id) => id).filter(id => !seenBy(play).includes(id));

  it("remembers a packet once, and none after predicting starts", () => {
    const [a, b] = others(start()) as [number, number];
    const play = send(send(start(), a), a);
    expect(play.probes).toEqual([a]);
    expect(send(play, play.puzzle.examples[0]!).probes).toEqual([a]);
    expect(send(startPredicting(play), b).probes).toEqual([a]);
    expect(takeHint(startPredicting(play)).hints).toBe(0);
  });

  it("narrows down the rules with every packet, down to the real one", () => {
    expect(rulesLeft(start())).toBeLessThan(rulesOf("home").length);
    expect(rulesLeft(others(start()).reduce(send, start()))).toBe(1);
  });

  it("needs all five predictions before locking in", () => {
    const play = predict(startPredicting(start()), 0, 1);
    expect(isDone(lockIn(play))).toBe(false);
    expect(isDone(answer(start()))).toBe(true);
    expect(predict(answer(start()), 0, 1)).toEqual(answer(start()));
  });

  it("pays for right predictions, minus extra packets and hints", () => {
    expect([0, 1, 2, 3, 5].map(wrong => score(answer(start(), wrong)))).toEqual([100, 60, 30, 10, 10]);
    expect(rightCount(answer(start(), 2))).toBe(3);
    expect(squares(answer(start(), 1))).toBe("🟥🟩🟩🟩🟩");
    const sent = (n: number) => others(start()).slice(0, n).reduce(send, start());
    expect([6, 7, 9, 60].map(n => pot(sent(n)))).toEqual([100, 95, 85, 20]);
    expect(pot(takeHint(start()))).toBe(90);
  });

  it("runs out of hints", () => {
    const play = [1, 2, 3, 4].reduce(takeHint, start());
    expect(play.hints).toBe(play.puzzle.rule.hints.length);
  });
});
