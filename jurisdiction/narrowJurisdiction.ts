import type { JurisdictionMatch } from "./types";

/** 最も長い一致語を持つ候補が1件だけなら返す。 */
export function narrowJurisdiction(
  matches: JurisdictionMatch[],
): JurisdictionMatch | null {
  let bestLength = 0;
  let bestMatch: JurisdictionMatch | null = null;

  for (const match of matches) {
    const longestLength = Math.max(
      0,
      ...match.matchedTerms.map((term) => term.length),
    );

    if (longestLength > bestLength) {
      bestLength = longestLength;
      bestMatch = match;
    } else if (longestLength === bestLength) {
      bestMatch = null;
    }
  }

  return bestMatch;
}
