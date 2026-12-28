import { look, THREAD_NAMES, type Puzzle, type State } from "@shared/race-condition/rules";
import "./trace.css";

interface Props {
  puzzle: Puzzle;
  states: readonly State[];
  order: readonly number[];
  /** Rewinds to just after this many turns. */
  onRewind?: (turns: number) => void;
}

/** The schedule so far: one block per turn, notched where a step was blocked, with room for the turns to come. */
export function Trace({ puzzle, states, order, onRewind }: Props) {
  const total = puzzle.threads.reduce((n, t) => n + t.program.length, 0);
  return (
    <ol className="rc-trace" aria-label="Schedule so far">
      {Array.from({ length: total }, (_, i) => {
        const thread = order[i];
        if (thread === undefined) return <li key={i} aria-hidden="true" />;
        const blocked = Boolean(look(puzzle, states[i]!, thread)?.hit);
        const name = `Turn ${i + 1}: ${THREAD_NAMES[thread]}${blocked ? ", blocked" : ""}`;
        const className = blocked ? "blocked" : undefined;
        return (
          <li key={i} data-thread={thread} className={order[i - 1] === thread ? "same" : undefined}>
            {onRewind ? (
              <button className={className} title={`${name}. Click to rewind to here.`} aria-label={`${name}. Rewind to here`} onClick={() => onRewind(i + 1)} />
            ) : (
              <span className={className} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
