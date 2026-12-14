// Nickname rules, shared by the browser (instant feedback) and the API (enforcement).

export const NICK_MIN = 2;
export const NICK_MAX = 16;

// Deliberately short: it catches the obvious stuff. Anything else can be removed by hand (see README).
// Blocked anywhere in the name:
const BLOCKED = [
  "fuck", "shit", "cunt", "bitch", "nigger", "nigga", "faggot", "retard", "whore", "slut", "hitler", "nazi",
  "penis", "vagina", "pussy", "porn", "kanker", "neuk", "tering", "tyfus", "mongool", "moderator"
];
// Blocked only as the whole name (they appear inside harmless words: Hancock, grapes, Skutt...):
const BLOCKED_EXACT = ["dick", "cock", "rape", "fag", "kut", "hoer", "admin", "system", "root"];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", "$": "s" };

/** Case-, spacing- and punctuation-insensitive key, so "Neo", "neo" and "n.e.o" can't all be taken. */
export function nicknameKey(nickname: string): string {
  return nickname.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export type NicknameCheck = { ok: true; nickname: string; key: string } | { ok: false; reason: string };

export function checkNickname(raw: unknown): NicknameCheck {
  if (typeof raw !== "string") return { ok: false, reason: "Pick a nickname." };
  const nickname = raw.normalize("NFKC").trim().replace(/\s+/g, " ");
  if (nickname.length < NICK_MIN) return { ok: false, reason: `At least ${NICK_MIN} characters.` };
  if (nickname.length > NICK_MAX) return { ok: false, reason: `At most ${NICK_MAX} characters.` };
  if (!/^[A-Za-z0-9 _.\-]+$/.test(nickname)) return { ok: false, reason: "Letters, digits, spaces, _ - and . only." };
  const key = nicknameKey(nickname);
  if (key.length < NICK_MIN) return { ok: false, reason: "Use at least 2 letters or digits." };
  const folded = nickname.toLowerCase().replace(/[0-9@$]/g, c => LEET[c] ?? c).replace(/[^a-z]/g, "");
  if (BLOCKED.some(w => folded.includes(w)) || BLOCKED_EXACT.includes(folded)) return { ok: false, reason: "Pick a different nickname." };
  return { ok: true, nickname, key };
}
