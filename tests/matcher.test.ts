import { describe, expect, it } from "vitest";
import { buildIndex, distance, match, normalize } from "../shared/edge-case/matcher";
import { findPrompt } from "../shared/edge-case/prompts";

function judge(promptId: string, input: string) {
  const prompt = findPrompt(promptId)!;
  const r = match(prompt, buildIndex(prompt), input);
  return r.kind === "match" ? `${r.answer.display} [${r.answer.tier}]` : r.kind;
}

describe("normalize", () => {
  it("keeps + and # so C, C++ and C# stay distinct", () => {
    expect(normalize("C")).toBe("c");
    expect(normalize("C++")).toBe("c++");
    expect(normalize("C#")).toBe("c#");
  });
  it("drops filler words and punctuation", () => {
    expect(normalize("The Bubble Sort", ["sort"])).toBe("bubble");
    expect(normalize("SHA-256")).toBe("sha256");
  });
});

describe("distance", () => {
  it("counts a transposition as one edit", () => {
    expect(distance("spectre", "specter", 2)).toBe(1);
  });
});

describe("match", () => {
  it.each([
    ["se-lang", "python", "Python [hello]"],
    ["se-lang", "Haskel", "Haskell [senior]"],
    ["se-lang", "Javascrpit", "JavaScript [hello]"],
    ["se-sort", "bubble", "Bubble sort [hello]"],
    ["se-git", "git commit", "commit [hello]"],
    ["se-http", "I'm a teapot", "418 I'm a teapot [copy]"],
    ["se-http", "451", "451 Unavailable For Legal Reasons [zero]"],
    ["se-js", "solid.js", "SolidJS [senior]"],
    ["se-db", "cosmosdb", "Cosmos DB [senior]"],
    ["cy-namedvuln", "specter", "Spectre [copy]"],
    ["cy-attack", "DDoS attack", "DDoS [hello]"],
    ["cy-auth", "2FA", "Two-factor authentication [hello]"]
  ])("%s: %s → %s", (id, input, expected) => {
    expect(judge(id, input)).toBe(expected);
  });

  it("never fuzzy-matches numbers", () => {
    expect(judge("se-http", "4044")).toBe("none");
  });

  it("returns none for unknown answers", () => {
    expect(judge("se-ds", "banana")).toBe("none");
  });
});
