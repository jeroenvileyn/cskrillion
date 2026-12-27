import { HELP_COST } from "@shared/help";
import "./rules.css";

/** One line of squares: # filled, x crossed out, ? could still be either. */
function Strip({ clue, squares }: { clue: string; squares: string }) {
  return (
    <span className="strip">
      <b>{clue}</b>
      {[...squares].map((c, i) => (
        <i key={i} className={c === "#" ? "filled" : c === "x" ? "crossed" : c === "?" ? "maybe" : undefined} />
      ))}
    </span>
  );
}

const RULES = [
  {
    title: "Numbers are runs of squares",
    text: "2 1 means two filled squares in a row, a gap of at least one, then one more. In that order.",
    strips: [["2 1", "##.#."], ["2 1", ".##.#"]]
  },
  {
    title: "Look for what's always true",
    text: "A 4 in five squares can start in two places. The middle three are filled either way, so fill them.",
    strips: [["4", "####."], ["4", ".####"], ["4", "?###?"]]
  },
  {
    title: "Cross out what can't be",
    text: "Mark squares you know are empty. They often settle the line that goes the other way.",
    strips: [["3", "x###x"], ["1", "xx#xx"]]
  },
  {
    title: "Rows and columns take turns",
    text: "Every square you settle in a row is a clue for its column. Go back and forth until the picture is there.",
    strips: [["5", "#####"], ["1 1", "#x#xx"]]
  }
] as const;

export function Rules() {
  return (
    <div className="bm-rules">
      <ul>
        {RULES.map(r => (
          <li key={r.title}>
            <div className="strips" aria-hidden="true">
              {r.strips.map(([clue, squares], i) => (
                <Strip key={i} clue={clue} squares={squares} />
              ))}
            </div>
            <div>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="bm-controls">
        <b>Controls.</b> Drag to paint a whole run. Right-click, or switch to Cross, to cross squares out. Keyboard: arrows, space to fill, X to
        cross out.
      </p>
      <p className="bm-stuck">
        <b>Stuck?</b> You never have to guess. A hint clears your mistakes if there are any, or else shows the easiest line to continue on and
        why. It costs {HELP_COST} points. Undo is free.
      </p>
    </div>
  );
}
