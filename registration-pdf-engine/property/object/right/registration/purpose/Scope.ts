export type Scope = "全部" | "一部";

const SCOPE_AT_START = /^(全部|一部)/u;

/** 先頭の範囲表記を読み、残りを返す。表記がなければ null。 */
export function readScopeAtStart(
  text: string,
): { scope: Scope; remainingText: string } | null {
  const match = SCOPE_AT_START.exec(text);
  if (match === null) return null;

  const scope = match[0] === "一部" ? "一部" : "全部";
  const remainingText = text.slice(match[0].length);
  return { scope, remainingText };
}
