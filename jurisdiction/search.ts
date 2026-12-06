import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Jurisdiction, JurisdictionMatch } from "./types";

const defaultDataPath = join(
  dirname(fileURLToPath(import.meta.url)),
  "jurisdictions.json",
);

/** 保存済み JSON を読み込み、庁ごとのオブジェクト配列に戻す。 */
export async function loadJurisdictions(
  dataPath: string = defaultDataPath,
): Promise<Jurisdiction[]> {
  const json = await readFile(dataPath, "utf8");
  const data: unknown = JSON.parse(json);

  if (
    !Array.isArray(data) ||
    !data.every(
      (item): item is Jurisdiction =>
        typeof item === "object" &&
        item !== null &&
        typeof item.office === "string" &&
        typeof item.officeGuideMapLink === "string" &&
        typeof item.propertyRaw === "string" &&
        Array.isArray(item.propertyJurisdictions) &&
        item.propertyJurisdictions.every((term: unknown) => typeof term === "string") &&
        typeof item.corporateRaw === "string" &&
        Array.isArray(item.corporateJurisdictions) &&
        item.corporateJurisdictions.every((term: unknown) => typeof term === "string"),
    )
  ) {
    throw new Error(`管轄データの形式が正しくありません: ${dataPath}`);
  }

  return data;
}

/** 所在文字列に一致する不動産登記の管轄をすべて返す。 */
export async function searchJurisdictions(
  address: string,
): Promise<JurisdictionMatch[]> {
  const jurisdictions = await loadJurisdictions();
  const results: JurisdictionMatch[] = [];

  for (const jurisdiction of jurisdictions) {
    const matchedTerms = jurisdiction.propertyJurisdictions.filter(
      (term) => term !== "" && address.includes(term),
    );

    if (matchedTerms.length === 0) continue;

    // jurisdiction.propertyRaw が reduce の initialValue（最初の html）。
    // 日南支局の例: html = "日南市<br>串間市", term = "日南市"。
    // 次の反復では、前回の replaceAll の結果が html に入る。
    const highlightedPropertyHtml = matchedTerms.reduce(
      (html, term) => html.replaceAll(term, `<span class="hit">${term}</span>`),
      jurisdiction.propertyRaw,
    );

    results.push({
      ...jurisdiction,
      matchedTerms,
      highlightedPropertyHtml,
    });
  }

  return results;
}


