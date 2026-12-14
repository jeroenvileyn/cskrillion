export type BugKind = "security" | "logic";

export type Lang = "python" | "javascript" | "typescript" | "c" | "go" | "java" | "php" | "sql" | "bash" | "rust" | "csharp";

export interface Snippet {
  id: string;
  kind: BugKind;
  lang: Lang;
  /** Short name shown above the code, e.g. "Password reset". */
  title: string;
  /** What the code is supposed to do. The bug is where it doesn't. */
  context: string;
  /** The code. Leading/trailing blank lines are trimmed; lines are numbered from 1. */
  code: string;
  /**
   * Text that appears on the buggy line (and on no other line). Give several when more than one line
   * counts as finding the bug, e.g. the line that builds a query and the line that runs it.
   */
  bug: string | string[];
  /** What goes wrong, shown after the round. */
  explanation: string;
  /** The corrected version of the bug line. */
  fix: string;
  /** CWE id for security bugs, e.g. "CWE-89". */
  cwe?: string;
}
