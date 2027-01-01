import type { PurposeChunk } from "../chunk/chunkPurposeText";

/** 括弧内の用途と、括弧を除いた中身のチャンク。値への変換は後段で行う。 */
export type PurposeParenthesesResult = {
  readonly kind:
    | "shareHolder"
    | "acquisition"
    | "registrationReference"
    | "amountPart"
    | "rightQualifier"
    | "unknown";
  readonly chunks: readonly PurposeChunk[];
};

/** 目的欄の括弧１組を分類する基底クラス。 */
export abstract class PurposeParentheses {
  /**
   * 括弧１組のチャンクと、その用途を保持する。
   * @param matchedChunks 開き括弧から閉じ括弧までのチャンク。
   * @param kind 括弧内の用途を示す種類。
   */
  protected constructor(
    readonly matchedChunks: readonly PurposeChunk[],
    readonly kind: PurposeParenthesesResult["kind"],
  ) {}

  /**
   * 目的欄の括弧１組を、括弧内の表記から用途別に分類する。
   *
   * 保存済みの権利部記録例では、同じ括弧でも次のように用途が異なる。
   * - 216「乙某持分一部（順位４番で登記した持分一部）移転」: 取得順位と範囲。
   * - 703「抵当権設定保全仮登記（甲区何番仮処分）」: 関連する登記の参照。
   * - 428「何番抵当権の一部（金２，０００万円のうち１，０００万円分）転抵当」: 金額による一部指定。
   * - 676「何番抵当権（地上権）仮処分」: 権利の説明。
   * 分類できない括弧も原文を捨てず unknown とする。
   * @param chunks 開き括弧から対応する閉じ括弧までの、記載順のチャンク。
   * @returns 判定した用途と括弧内のチャンク。未対応や括弧の欠落時は unknown。
   */
  static classify(chunks: readonly PurposeChunk[]): PurposeParenthesesResult {
    if (chunks[0]?.text !== "（" || chunks.at(-1)?.text !== "）") {
      return { kind: "unknown", chunks };
    }

    const innerChunks = chunks.slice(1, -1);
    const innerText = innerChunks.map((chunk) => chunk.text).join("");
    if (innerText.startsWith("又は")) {
      return { kind: "unknown", chunks: innerChunks };
    }

    if (
      innerChunks.some((chunk) => chunk.kind === "rankSymbol") &&
      innerText.includes("で登記した持分")
    ) {
      return { kind: "acquisition", chunks: innerChunks };
    }

    if (/仮処分|保全仮登記/u.test(innerText)) {
      return { kind: "registrationReference", chunks: innerChunks };
    }

    if (/金.+円/u.test(innerText)) {
      return { kind: "amountPart", chunks: innerChunks };
    }

    if (
      (innerChunks[0]?.kind === "text" ||
        innerChunks[0]?.kind === "allCoOwnersSymbol") &&
      innerChunks.some((chunk) => chunk.kind === "shareSymbol") &&
      innerChunks.every(
        (chunk, index) =>
          chunk.kind === "text" ||
          chunk.kind === "shareSymbol" ||
          chunk.kind === "exceptSymbol" ||
          chunk.kind === "allCoOwnersSymbol" ||
          (chunk.kind === "separator" && chunk.text === "、") ||
          (chunk.kind === "scope" && index === innerChunks.length - 1),
      )
    ) {
      return { kind: "shareHolder", chunks: innerChunks };
    }

    if (
      innerChunks.some((chunk) => chunk.kind === "right") &&
      !innerText.endsWith("事項")
    ) {
      return { kind: "rightQualifier", chunks: innerChunks };
    }

    return { kind: "unknown", chunks: innerChunks };
  }
}
