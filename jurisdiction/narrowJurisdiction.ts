import type { JurisdictionMatch } from "./types";

/** 候補の原文に市区町村名を含む庁が一つだけなら返す。 */
export function narrowJurisdiction(
  address: string,
  matches: JurisdictionMatch[],
): JurisdictionMatch | null {
  // 所在文字列の先頭に都道府県名があれば取り除き、市区町村名を抽出しやすくする。
  const withoutPrefecture = address.replace(
    /^(?:北海道|東京都|京都府|大阪府|.{2,3}県)/,
    "",
  );
  const municipality = withoutPrefecture.match(/^(.+?[市区町村郡])/)?.[1];

  if (!municipality) return null;

  const candidates = matches.filter((match) =>
    match.propertyRaw.includes(municipality),
  );

  return candidates.length === 1 ? candidates[0] : null;
}
