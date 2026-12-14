import type { Snippet } from "../types";
import { LOGIC_SNIPPETS } from "./logic";
import { SECURITY_SNIPPETS } from "./security";

export const SNIPPETS: Snippet[] = [...SECURITY_SNIPPETS, ...LOGIC_SNIPPETS];

export function findSnippet(id: string): Snippet | undefined {
  return SNIPPETS.find(s => s.id === id);
}
