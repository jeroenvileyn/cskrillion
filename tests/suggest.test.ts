// Checks the "suggest this answer" links on the Edge Case results screen.
import { describe, expect, it } from "vitest";
import { PROMPTS } from "../shared/edge-case/prompts";
import { REPO_URL, suggestUrl } from "../shared/edge-case/suggest";

describe("suggestUrl", () => {
  const prompt = PROMPTS[0]!;

  it("opens the answer-suggestion form with the prompt and answer filled in", () => {
    const url = new URL(suggestUrl(prompt, "  Some & odd \"answer\"?  ", "2026-12-14"));
    expect(url.origin + url.pathname).toBe(`${REPO_URL}/issues/new`);
    expect(url.searchParams.get("template")).toBe("answer-suggestion.yml");
    expect(url.searchParams.get("answer")).toBe('Some & odd "answer"?');
    expect(url.searchParams.get("prompt")).toBe(`${prompt.id}: ${prompt.prompt}`);
    expect(url.searchParams.get("title")).toContain(prompt.id);
    expect(url.searchParams.get("day")).toBe("2026-12-14");
  });

  it("leaves the day out for practice games and caps the answer length", () => {
    const url = new URL(suggestUrl(prompt, "x".repeat(200)));
    expect(url.searchParams.has("day")).toBe(false);
    expect(url.searchParams.get("answer")).toHaveLength(80);
  });
});
