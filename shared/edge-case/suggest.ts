// Links that let a player suggest a missing answer: they open a pre-filled GitHub issue for review.
import type { Prompt } from "./types";

export const REPO_URL = "https://github.com/jeroenvileyn/cskrillion";
/** The issue form in .github/ISSUE_TEMPLATE; its field ids are filled from the query string. */
export const SUGGEST_TEMPLATE = "answer-suggestion.yml";

/** A URL that opens a new "answer suggestion" issue for this prompt and answer. */
export function suggestUrl(prompt: Prompt, answer: string, day?: string): string {
  const clean = answer.trim().slice(0, 80);
  const params = new URLSearchParams({
    template: SUGGEST_TEMPLATE,
    title: `Answer suggestion: "${clean}" for ${prompt.id}`,
    prompt: `${prompt.id}: ${prompt.prompt}`,
    answer: clean
  });
  if (day) params.set("day", day);
  return `${REPO_URL}/issues/new?${params.toString()}`;
}
