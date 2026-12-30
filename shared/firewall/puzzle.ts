// A puzzle: a secret rule, two packets that are given away at the start, and the packets to predict at the end.
import { seeded, shuffle } from "../daily";
import { PACKETS, packetOf } from "./packets";
import { fitting, rulesOf, type Mode, type Rule } from "./rules";

export const TESTS = 5;
/** How many stand-ins there are for each packet to predict, in case the player has already sent it. */
const SPARES = 6;
/** Preferably no more than this many of the five share a colour or a shape: four red ones would give the exception away. */
const SAME = 2;

export interface Puzzle {
  mode: Mode;
  rule: Rule;
  seed: string;
  /** One packet that gets through and one that's blocked. */
  examples: number[];
}

const distance = (a: number, b: number) => {
  const p = packetOf(a), q = packetOf(b);
  return p.filter((v, i) => v !== q[i]).length;
};

export function makePuzzle(mode: Mode, rule: Rule, seed: string): Puzzle {
  const order = shuffle(Array.from({ length: PACKETS }, (_, id) => id), seeded(`${seed}|examples`));
  const passes = order.find(id => !rule.blocks[id])!;
  // Different in every way, or the pair would give away too much.
  const blocked = order.find(id => rule.blocks[id] && distance(id, passes) === 3) ?? order.find(id => rule.blocks[id])!;
  return { mode, rule, seed, examples: [passes, blocked] };
}

/**
 * The packets to predict. Each one is picked to catch as many wrong rules as possible that the earlier ones let slip,
 * so half an idea of the rule isn't enough. Two or three are blocked. `sent` packets are swapped for stand-ins that
 * behave the same; otherwise everybody gets the same five.
 */
export function testPackets(puzzle: Puzzle, sent: readonly number[] = []): number[] {
  const { mode, rule, seed, examples } = puzzle;
  const rand = seeded(`${seed}|tests`);
  const order = shuffle(Array.from({ length: PACKETS }, (_, id) => id).filter(id => !examples.includes(id)), rand);
  const verdicts = shuffle([0, 1, 0, 1, rand() < 0.5 ? 0 : 1], rand);
  // Wrong rules that are nearly right matter most: those are the ones a player ends up believing.
  let rivals = rulesOf(mode)
    .filter(r => r !== rule)
    .map(r => ({ r, weight: 1 / r.blocks.reduce((n, b, id) => n + (b === rule.blocks[id] ? 0 : 1), 0) ** 2 }));
  const used = new Set<number>();
  const picked: number[] = [];
  const crowded = (id: number) => {
    const [color, shape] = packetOf(id);
    const count = (attr: 0 | 1, value: number) => picked.filter(other => packetOf(other)[attr] === value).length;
    return count(0, color) >= SAME || count(1, shape) >= SAME ? 1 : 0;
  };
  return verdicts.map(verdict => {
    const ranked = order
      .filter(id => rule.blocks[id] === verdict && !used.has(id))
      .map(id => ({ id, caught: rivals.reduce((sum, { r, weight }) => sum + (r.blocks[id] === verdict ? 0 : weight), 0), crowded: crowded(id) }))
      .sort((a, b) => a.crowded - b.crowded || b.caught - a.caught)
      .slice(0, SPARES);
    ranked.forEach(({ id }) => used.add(id));
    const first = ranked[0]!.id;
    picked.push(first);
    rivals = rivals.filter(({ r }) => r.blocks[first] === verdict);
    return (ranked.find(({ id }) => !sent.includes(id)) ?? ranked[0]!).id;
  });
}

/** The packet that splits the rules that still fit most evenly. */
export function bestProbe(rules: Rule[]): number {
  let best = 0, bestGap = Infinity;
  for (let id = 0; id < PACKETS; id++) {
    let blocked = 0;
    for (const r of rules) blocked += r.blocks[id]!;
    const gap = Math.abs(rules.length - 2 * blocked);
    if (gap < bestGap) [best, bestGap] = [id, gap];
  }
  return best;
}

/** How many packets a flawless player sends before only one rule is left. */
export function botProbes(puzzle: Puzzle): number {
  let rules = fitting(rulesOf(puzzle.mode), puzzle.rule, puzzle.examples);
  let sent = 0;
  for (; rules.length > 1; sent++) rules = fitting(rules, puzzle.rule, [bestProbe(rules)]);
  return sent;
}
