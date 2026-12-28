// The rules as short looping examples, on the home page and in the dialog during a game.
import { readPuzzle } from "@shared/race-condition/notation";
import { HELP_COST } from "@shared/race-condition/play";
import { Replay } from "./Replay";
import "./rules.css";

const RULES = [
  {
    title: "You pick whose turn it is",
    text: "Every thread has a fixed program. Tap one and it takes its next step, the way its arrow points. You can't change the steps, only the order.",
    puzzle: readPuzzle("A..a/B..b RRR RRR"),
    order: [0, 1, 1, 0, 0, 1]
  },
  {
    title: "A bump still uses up the step",
    text: "Walk into a wall or another thread and nothing moves, but the step is gone. That's how you change where someone ends up.",
    puzzle: readPuzzle("AaBb RR R"),
    order: [0, 0, 1]
  },
  {
    title: "Timing is everything",
    text: "Same programs, other order: B left too early, so A walked past its port. When all programs are done, everyone has to be home.",
    puzzle: readPuzzle("AaBb RR R"),
    order: [1, 0, 0]
  },
  {
    title: "Hold the lock",
    text: "Only in Mutex: the gate is open as long as any thread stands on the purple pad.",
    puzzle: readPuzzle("A=a./Bo.b RR RRR"),
    order: [1, 0, 0, 1, 1]
  }
];

export function Rules() {
  return (
    <div className="rc-rules">
      <ul>
        {RULES.map(r => (
          <li key={r.title}>
            <div className="rc-rule-board">
              <Replay puzzle={r.puzzle} order={r.order} pace={850} />
            </div>
            <div>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="rc-rules-stuck">
        <b>Stuck?</b> Undo and Restart are free, and you can click any block in the schedule to rewind to it. A hint shows whose turn it should be,
        first rewinding to the last moment that could still work. It costs {HELP_COST} points. Every puzzle can be solved.
      </p>
    </div>
  );
}
