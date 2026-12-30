// Every rule a firewall can have. Small enough to list them all, so the game can tell which ones still fit what the player has seen.
import { ATTR_NAMES, COLORS, PACKETS, packetOf, PORTS, SHAPES, type Attr } from "./packets";

export type Mode = "home" | "office" | "bank";
export const MODE_KEYS: readonly Mode[] = ["home", "office", "bank"];

/** One thing that can be true of a packet, like "red or blue" or "on an even port". */
interface Condition {
  key: string;
  attr: Attr;
  /** Indexes of the values it's true for. */
  values: number[];
  /** Fits after "if it's". */
  text: string;
}

export interface Rule {
  /** Identifies the rule in a saved game. */
  key: string;
  text: string;
  /** For every packet: 1 if it's blocked. */
  blocks: Uint8Array;
  /** The properties the rule looks at. */
  attrs: Attr[];
  /** Facts about the rule to give away one by one, the least revealing first. */
  hints: string[];
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

function named(attr: 0 | 1, size: number): Condition[] {
  const names = attr === 0 ? COLORS : SHAPES.map(s => `a ${s}`);
  const all = range(0, names.length - 1);
  const sets = size === 2 ? all.flatMap(a => all.filter(b => b > a).map(b => [a, b])) : all.map(a => [a]);
  return sets.map(set => ({
    key: `${"cs"[attr]}${set.join("")}`,
    attr,
    values: set,
    text: set.map(i => names[i]).join(" or ")
  }));
}

/** Everything but one value. */
const but = (attr: 0 | 1): Condition[] =>
  named(attr, 1).map(c => ({ key: `!${c.key}`, attr, values: range(0, 3).filter(v => v !== c.values[0]), text: `not ${c.text}` }));

const port = (key: string, text: string, test: (n: number) => boolean): Condition => ({
  key: `p${key}`,
  attr: 2,
  values: PORTS.flatMap((n, i) => (test(n) ? [i] : [])),
  text: `on ${text}`
});
const PARITY = [port("even", "an even port", n => n % 2 === 0), port("odd", "an odd port", n => n % 2 === 1)];
const above = (k: number) => port(`>${k}`, `a port above ${k}`, n => n > k);
const below = (k: number) => port(`<${k}`, `a port below ${k}`, n => n < k);
const between = (a: number, b: number) => port(`${a}-${b}`, `a port from ${a} to ${b}`, n => n >= a && n <= b);

const picks = (attr: 0 | 1) => [...named(attr, 1), ...named(attr, 2)];

function build(key: string, text: string, conditions: Condition[], test: (...met: boolean[]) => boolean, hints: string[] = []): Rule {
  const blocks = new Uint8Array(PACKETS);
  for (let id = 0; id < PACKETS; id++) {
    const packet = packetOf(id);
    blocks[id] = test(...conditions.map(c => c.values.includes(packet[c.attr]))) ? 1 : 0;
  }
  const matters = (a: Attr) => conditions.some(c => c.attr === a);
  const ATTRS = [0, 1, 2] as const;
  return {
    key,
    text,
    blocks,
    attrs: ATTRS.filter(matters),
    hints: [...ATTRS.filter(a => !matters(a)).map(a => `The ${ATTR_NAMES[a]} doesn't matter.`), ...hints]
  };
}

function homeRules(): Rule[] {
  const ports = [...PARITY, ...range(2, 6).map(above), ...range(3, 7).map(below), between(3, 5), between(4, 6), between(3, 6)];
  return [...picks(0), ...but(0), ...picks(1), ...but(1), ...ports].map(c => build(c.key, `Blocks a packet if it's ${c.text}.`, [c], met => met));
}

function officeRules(): Rule[] {
  const ports = [...PARITY, ...range(3, 5).map(above), ...range(4, 6).map(below)];
  const pairs = [
    [picks(0), picks(1)],
    [picks(0), ports],
    [picks(1), ports]
  ].flatMap(([left, right]) => left!.flatMap(a => right!.map(b => [a, b] as const)));
  return pairs.flatMap(([a, b]) => [
    build(`${a.key}&${b.key}`, `Blocks a packet if it's ${a.text}, and also ${b.text}.`, [a, b], (x, y) => x && y, ["It only blocks when two things are true at once."]),
    build(`${a.key}|${b.key}`, `Blocks a packet if it's ${a.text}, or if it's ${b.text}.`, [a, b], (x, y) => x || y, ["Two different things get a packet blocked, and either one is enough."])
  ]);
}

function bankRules(): Rule[] {
  const ports = [...PARITY, above(4), below(5)];
  return ([0, 1] as const).flatMap(attr => {
    const conditions = [...picks(attr === 0 ? 1 : 0), ...ports];
    return named(attr, 1).flatMap(group =>
      conditions.flatMap(usual =>
        conditions
          .filter(c => c !== usual)
          .map(special => {
            const flipped =
              special.attr === usual.attr &&
              special.values.length + usual.values.length === (usual.attr === 2 ? PORTS.length : COLORS.length) &&
              !special.values.some(v => usual.values.includes(v));
            const exception = flipped ? "it's exactly the other way round" : `it's blocked if it's ${special.text} instead`;
            return build(
              `${group.key}?${special.key}:${usual.key}`,
              `Blocks a packet if it's ${usual.text}. The exception: if it's ${group.text}, ${exception}.`,
              [group, special, usual],
              (inGroup, a, b) => (inGroup ? a! : b!),
              [`The exception is for one ${ATTR_NAMES[attr]}.`, `The exception: it treats a packet differently if it's ${group.text}.`]
            );
          })
      )
    );
  });
}

/** Rules that block almost nothing or almost everything are no fun to look for. */
const MIN_SHARE = 1 / 8;
const MAX_SHARE = 3 / 4;

const share = (rule: Rule) => rule.blocks.reduce((n, b) => n + b, 0) / PACKETS;

const cache = new Map<Mode, Rule[]>();

/** All the rules of a mode. No two block exactly the same packets. */
export function rulesOf(mode: Mode): Rule[] {
  let rules = cache.get(mode);
  if (!rules) {
    const seen = new Set<string>();
    rules = { home: homeRules, office: officeRules, bank: bankRules }[mode]().filter(rule => {
      const table = rule.blocks.join("");
      if (seen.has(table) || share(rule) < MIN_SHARE || share(rule) > MAX_SHARE) return false;
      return seen.add(table);
    });
    cache.set(mode, rules);
  }
  return rules;
}

/** The rules that agree with the real one on every packet in `seen`. */
export const fitting = (rules: Rule[], rule: Rule, seen: readonly number[]) =>
  rules.filter(r => seen.every(id => r.blocks[id] === rule.blocks[id]));
