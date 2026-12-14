// A tiny line-by-line syntax highlighter: enough colour to read code quickly, no dependencies.
import type { ReactNode } from "react";
import type { Lang } from "@shared/spot-the-bug/types";

const KEYWORDS: Record<Lang, string> = {
  python: "def return if elif else for while in not and or is None True False import from as with class try except raise lambda yield pass async await",
  javascript: "function return if else for of in while const let var new async await try catch throw class this null undefined true false typeof require",
  typescript: "function return if else for of in while const let var new async await try catch throw class this null undefined true false typeof string number boolean",
  c: "int char void return if else for while sizeof struct const unsigned size_t NULL define include static",
  go: "func return if else for range defer var type struct map nil err package import go chan",
  java: "public private static final class return if else for while new int boolean String null true false import void",
  php: "function return if else foreach include require echo true false null string bool void",
  sql: "SELECT FROM WHERE AND OR NOT IN EXISTS JOIN LEFT ON GROUP BY ORDER DESC ASC AS COUNT CREATE ROLE GRANT ALTER TO LOGIN PASSWORD ON DATABASE SCHEMA USAGE CONNECT INSERT UPDATE NULL",
  bash: "if then fi else for do done echo set local",
  rust: "fn let mut return if else unsafe match pub use struct impl",
  csharp: "public static string var return if new private void using"
};

const COMMENT: Record<Lang, RegExp> = {
  python: /#.*/y, bash: /#.*/y, sql: /--.*/y,
  javascript: /\/\/.*/y, typescript: /\/\/.*/y, c: /\/\/.*/y, go: /\/\/.*/y, java: /\/\/.*/y,
  php: /\/\/.*/y, rust: /\/\/.*/y, csharp: /\/\/.*/y
};

const STRING = /f?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/y;
const NUMBER = /\b\d+(?:\.\d+)?\b/y;
const WORD = /[A-Za-z_$][\w$]*/y;

const keywordSets = new Map<Lang, Set<string>>();
function keywords(lang: Lang): Set<string> {
  let set = keywordSets.get(lang);
  if (!set) keywordSets.set(lang, (set = new Set(KEYWORDS[lang].split(" "))));
  return set;
}

function at(re: RegExp, text: string, i: number): string | null {
  re.lastIndex = i;
  const m = re.exec(text);
  return m ? m[0] : null;
}

export function highlight(line: string, lang: Lang): ReactNode[] {
  const out: ReactNode[] = [];
  const kw = keywords(lang);
  let plain = "";
  const flush = () => {
    if (plain) out.push(plain);
    plain = "";
  };
  let i = 0;
  while (i < line.length) {
    const comment = at(COMMENT[lang], line, i);
    if (comment) {
      flush();
      out.push(<span key={i} className="tok-comment">{comment}</span>);
      break;
    }
    const str = at(STRING, line, i);
    if (str) {
      flush();
      out.push(<span key={i} className="tok-string">{str}</span>);
      i += str.length;
      continue;
    }
    const word = at(WORD, line, i);
    if (word) {
      const prev = line[i - 1];
      if (prev && /[\w$]/.test(prev)) {
        plain += word;
      } else if (kw.has(word) || (lang === "sql" && kw.has(word.toUpperCase()))) {
        flush();
        out.push(<span key={i} className="tok-kw">{word}</span>);
      } else if (line[i + word.length] === "(") {
        flush();
        out.push(<span key={i} className="tok-fn">{word}</span>);
      } else {
        plain += word;
      }
      i += word.length;
      continue;
    }
    const num = at(NUMBER, line, i);
    if (num) {
      flush();
      out.push(<span key={i} className="tok-num">{num}</span>);
      i += num.length;
      continue;
    }
    plain += line[i];
    i++;
  }
  flush();
  return out;
}
