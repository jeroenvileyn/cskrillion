import type { Prompt } from "../types";
import { CYBER_PROMPTS } from "./cyber";
import { CYBER_PROMPTS_2 } from "./cyber-2";
import { CYBER_PROMPTS_3 } from "./cyber-3";
import { CYBER_PROMPTS_4 } from "./cyber-4";
import { SOFTWARE_PROMPTS } from "./software";
import { SOFTWARE_PROMPTS_2 } from "./software-2";
import { SOFTWARE_PROMPTS_3 } from "./software-3";
import { SOFTWARE_PROMPTS_4 } from "./software-4";

export const PROMPTS: readonly Prompt[] = [...CYBER_PROMPTS, ...CYBER_PROMPTS_2, ...CYBER_PROMPTS_3, ...CYBER_PROMPTS_4, ...SOFTWARE_PROMPTS, ...SOFTWARE_PROMPTS_2, ...SOFTWARE_PROMPTS_3, ...SOFTWARE_PROMPTS_4];

export function findPrompt(id: string): Prompt | undefined {
  return PROMPTS.find(p => p.id === id);
}
