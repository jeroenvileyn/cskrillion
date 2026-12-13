import type { Prompt } from "../types";
import { CYBER_PROMPTS } from "./cyber";
import { SOFTWARE_PROMPTS } from "./software";

export const PROMPTS: readonly Prompt[] = [...CYBER_PROMPTS, ...SOFTWARE_PROMPTS];

export function findPrompt(id: string): Prompt | undefined {
  return PROMPTS.find(p => p.id === id);
}
