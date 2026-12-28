// One game of Sudo Ku as plain data: what's been filled in and the help used. No React, no storage.
import { helpScore, helpSquares } from "../help";
import { asText, clueMarks, full, isSolved, letterOf, bitsOf, type Marks, type Puzzle, type Size, type Unit } from "./grid";
import { applyStep, nextStep, type Step } from "./solver";

export { HELP_COST, MAX_SCORE } from "../help";

export interface Play {
  puzzle: Puzzle;
  marks: Marks;
  help: number;
}

export const newPlay = (puzzle: Puzzle): Play => ({ puzzle, marks: clueMarks(puzzle), help: 0 });
export const isDone = (play: Play) => isSolved(play.puzzle, play.marks);
export const isUntouched = ({ puzzle, marks }: Play) => marks.known.every((k, i) => k === puzzle.clue[i]);

function edit(play: Play, cells: Iterable<number>, change: (known: number, on: number, cell: number) => [known: number, on: number]): Play {
  if (isDone(play)) return play;
  const known = play.marks.known.slice();
  const on = play.marks.on.slice();
  let changed = false;
  for (const c of cells) {
    const clue = play.puzzle.clue[c]!;
    const given = play.puzzle.solution[c]! & clue;
    const [k, v] = change(known[c]!, on[c]!, c);
    // Whatever the clue says stays as it is.
    const nextKnown = k | clue;
    const nextOn = (v & k & ~clue) | given;
    if (nextKnown === known[c] && nextOn === on[c]) continue;
    known[c] = nextKnown;
    on[c] = nextOn;
    changed = true;
  }
  return changed ? { ...play, marks: { known, on } } : play;
}

/** Could this digit go here, going by the cell's own clue? */
export const allows = ({ puzzle }: Play, cell: number, digit: number) => (digit & puzzle.clue[cell]!) === (puzzle.solution[cell]! & puzzle.clue[cell]!);

/** Fills in a digit, or takes it away again when every cell already has it. Cells whose clue rules it out are skipped. */
export function setDigit(play: Play, cells: readonly number[], digit: number): Play {
  const { marks, puzzle } = play;
  const all = full(puzzle.size);
  const fitting = cells.filter(c => puzzle.clue[c] !== all && allows(play, c, digit));
  const has = fitting.every(c => marks.known[c] === all && marks.on[c] === digit);
  return edit(play, fitting, () => (has ? [0, 0] : [all, digit]));
}

/** Sets one switch on or off, or back to unknown when every cell already has it that way. */
export function setBit(play: Play, cells: readonly number[], bit: number, on: boolean): Play {
  const { marks, puzzle } = play;
  const open = cells.filter(c => !(puzzle.clue[c]! & bit));
  const has = open.every(c => marks.known[c]! & bit && Boolean(marks.on[c]! & bit) === on);
  return edit(play, open, (k, v) => (has ? [k & ~bit, v & ~bit] : [k | bit, on ? v | bit : v & ~bit]));
}

export const clear = (play: Play, cells: readonly number[]) => edit(play, cells, () => [0, 0]);
export const restart = (play: Play): Play => (isDone(play) ? play : { ...play, marks: clueMarks(play.puzzle) });

export interface Tally {
  on: number;
  off: number;
  open: number[];
  /** What the open cells must be, once the switch is on (or off) in half of the unit. */
  rest: boolean | null;
}

export function tally(size: Size, marks: Marks, unit: Unit, bit: number): Tally {
  const open = unit.cells.filter(c => !(marks.known[c]! & bit));
  const on = unit.cells.filter(c => marks.on[c]! & bit).length;
  const off = size.n - open.length - on;
  const half = size.n / 2;
  return { on, off, open, rest: !open.length ? null : on === half && off < half ? false : off === half && on < half ? true : null };
}

export interface Hint {
  play: Play;
  cells: number[];
  text: string;
}

/** Takes out mistakes if there are any, or else does the easiest next step and says why. */
export function hint(play: Play): Hint | null {
  if (isDone(play)) return null;
  const { puzzle, marks } = play;
  const wrong = marks.known.flatMap((k, i) => ((marks.on[i]! ^ puzzle.solution[i]!) & k ? [i] : []));
  if (wrong.length) {
    const fixed = edit(play, wrong, (k, v, c) => [k & ~(v ^ puzzle.solution[c]!), v]);
    return { play: { ...fixed, help: play.help + 1 }, cells: wrong, text: wrong.length === 1 ? "There was a mistake here. It's gone now." : `There were mistakes in ${wrong.length} cells. They're gone now.` };
  }
  const step = nextStep(puzzle.size, marks);
  if (!step) return null;
  return { play: { ...play, marks: applyStep(marks, step), help: play.help + 1 }, cells: step.sets.map(s => s.cell), text: explain(puzzle.size, marks, step) };
}

const NUMBER = ["zero", "one", "two", "three", "four"];
const either = (list: (string | number)[], word: string) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} ${word} ${list.at(-1)}` : `${list[0]}`);
const capital = (s: string) => s[0]!.toUpperCase() + s.slice(1);
export const unitName = (u: Unit) => `${u.kind} ${u.index + 1}`;

export function explain(size: Size, before: Marks, { sets, why }: Step): string {
  const half = NUMBER[size.n / 2];
  switch (why.kind) {
    case "count": {
      const r = letterOf(why.bit);
      return why.on
        ? `${capital(unitName(why.unit))} already has ${half} cells with ${r}, and that's half. The rest of it has none.`
        : `${capital(unitName(why.unit))} already has ${half} cells without ${r}, and that's half. All the others have it.`;
    }
    case "fits": {
      if (why.digits.length === 1) return `Only ${why.digits[0]} (${asText(size, full(size), why.digits[0]!)}) still fits here.`;
      const { cell, known, on } = sets[0]!;
      const news = bitsOf(size).filter(b => known & b && !(before.known[cell]! & b));
      const have = news.filter(b => on & b).map(letterOf);
      const lack = news.filter(b => !(on & b)).map(letterOf);
      const says = [have.length && `have ${either(have, "and")}`, lack.length && `lack ${either(lack, "and")}`].filter(Boolean).join(" and ");
      return `Only ${either(why.digits, "or")} still fits here, and those all ${says}.`;
    }
    case "place":
      return `This is the only cell in ${unitName(why.unit)} where ${why.digit} (${asText(size, full(size), why.digit)}) still fits.`;
    case "pair": {
      const [a, b] = why.pair.map(c => `row ${Math.floor(c / size.n) + 1}, column ${(c % size.n) + 1}`);
      return `In ${unitName(why.unit)}, two cells (${a} and ${b}) have to be ${why.digits[0]} and ${why.digits[1]}. No other cell there can be either, and that settles this one.`;
    }
  }
}

export const score = (play: Play) => helpScore(play.help);
export const squares = (play: Play) => helpSquares(play.help);
