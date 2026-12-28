// The rules with small examples, on the home page and in the dialog during a game.
import type { ReactNode } from "react";
import { LARGE } from "@shared/sudo-ku/grid";
import { HELP_COST } from "@shared/sudo-ku/play";
import { Cell } from "./Grid";
import "./rules.css";

const show = (known: number, on: number, clue = 0, key?: number) => <Cell key={key} size={LARGE} index={0} known={known} on={on} clue={clue} />;

const RULES: { title: string; text: ReactNode; example: ReactNode }[] = [
  {
    title: "A digit is three switches",
    text: "Like file permissions: r is worth 4, w is 2 and x is 1. Add up the ones that are on. So 5 is r-x, and 0 is nothing at all.",
    example: [5, 3, 0].map(v => show(7, v, 7, v))
  },
  {
    title: "It's still a sudoku",
    text: "Every row, column and box holds each digit from 0 to 7 exactly once.",
    example: Array.from({ length: 8 }, (_, v) => show(7, v, v % 3 ? 0 : 7, v))
  },
  {
    title: "Some clues keep a secret",
    text: "This one can be read, and can't be executed. The rest is hidden: it's 4 or 6. You can fill in single switches too.",
    example: (
      <>
        {show(5, 4, 5)}
        <em>→</em>
        {show(7, 4)}
        <em>or</em>
        {show(7, 6)}
      </>
    )
  },
  {
    title: "Count the switches",
    text: "Half of the digits have r, half don't. So as soon as a row, column or box has four r's, the rest has none. Same for w and x.",
    example: [4, 5, 6, 7].map(v => show(4, 4, 0, v)).concat([0, 1, 2, 3].map(v => show(4, 0, 4, v)))
  }
];

export function Rules() {
  return (
    <div className="sk-rules">
      <ul>
        {RULES.map(r => (
          <li key={r.title}>
            <div className="sk-example" aria-hidden="true">
              {r.example}
            </div>
            <div>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="sk-rules-stuck">
        <b>Stuck?</b> You never have to guess. A hint clears your mistakes if there are any, or else fills in the easiest next step and says why.
        It costs {HELP_COST} points; undo is free. <b>Guest</b> is a small grid without r, with the digits 0 to 3.
      </p>
    </div>
  );
}
