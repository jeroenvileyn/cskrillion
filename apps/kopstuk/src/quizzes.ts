// The user's quizzes, kept in this browser.
import { SAMPLE_QUIZ } from "@shared/kopstuk/sample";
import type { Quiz } from "@shared/kopstuk/types";
import { readStored, writeStored } from "./browserStorage";

const KEY = "kopstuk:quizzes";

/** Never empty: without any saved quiz you get the sample. */
export function loadQuizzes(): Quiz[] {
  const saved = readStored<Quiz[]>(KEY, []);
  return saved.length ? saved : [structuredClone(SAMPLE_QUIZ)];
}

export const saveQuizzes = (quizzes: Quiz[]) => writeStored(KEY, quizzes);
