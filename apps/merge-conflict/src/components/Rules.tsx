// The rules as short looping examples, on the home page and in the dialog during a game.
import type { Move } from "@shared/merge-conflict/board";
import { readBoard } from "@shared/merge-conflict/notation";
import { HELP_COST } from "@shared/merge-conflict/play";
import { Replay } from "./Replay";
import "./rules.css";

const right = (from: number): Move => ({ from, to: from + 1 });

const RULES = [
  {
    title: "Same numbers merge",
    text: "Drag a number onto an equal one right next to it. They become their sum. Diagonal doesn't count.",
    start: readBoard("4 4"),
    moves: [right(0)]
  },
  {
    title: "It lands where you drop it",
    text: "The sum stays on the tile you dropped on, so pick the side that keeps it close to its next match.",
    start: readBoard("4 4 8"),
    moves: [right(0), right(1)]
  },
  {
    title: "Patches fit any number",
    text: "+3 adds three, ×2 doubles. A patch works once, and two patches can't merge with each other.",
    start: readBoard("5 +3 8"),
    moves: [right(0), right(1)]
  },
  {
    title: "Gaps stay gaps",
    text: "Nothing slides into an empty square. Tiles with a gap between them can never meet again: that's a conflict.",
    start: readBoard("8 4 4"),
    moves: [right(1)]
  }
];

export function Rules() {
  return (
    <div className="rules">
      <ul>
        {RULES.map(r => (
          <li key={r.title}>
            <div className="rule-board">
              <Replay start={r.start} moves={r.moves} pace={1300} />
            </div>
            <div>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="rules-stuck">
        <b>Stuck?</b> Undo and Restart are free, as often as you like. A hint shows the next good merge, and “last good commit” takes you back
        to the last moment the board could still be solved. Those cost {HELP_COST} points each. Every board can be solved.
      </p>
    </div>
  );
}
