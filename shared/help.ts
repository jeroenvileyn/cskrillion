// Scoring for the puzzles without a time limit: you start at full marks and pay for help.

export const MAX_SCORE = 100;
/** Points off every time the game helps you along. Undoing your own moves is always free. */
export const HELP_COST = 10;
/** Finishing is always worth something. */
export const MIN_SCORE = 20;
const SQUARES = 5;

export const helpScore = (help: number) => Math.max(MIN_SCORE, MAX_SCORE - help * HELP_COST);

/** Five squares: a yellow one for every time you needed help. */
export function helpSquares(help: number): string {
  const used = Math.min(help, SQUARES);
  return "🟩".repeat(SQUARES - used) + "🟨".repeat(used);
}
