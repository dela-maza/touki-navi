export const RANK_NUMBER_SOURCE = "[０-９]+";
export const SAME_RANK_SOURCE = "（[^（）]+）";
export const APPENDIX_RANK_SOURCE =
  `付記(?<number>${RANK_NUMBER_SOURCE})号(?<sameRank>${SAME_RANK_SOURCE})?`;

const MAIN_RANK_PATTERN = new RegExp(
  `^${RANK_NUMBER_SOURCE}(?:${SAME_RANK_SOURCE})?$`,
  "u",
);
const APPENDIX_RANK_PATTERN = new RegExp(`^${APPENDIX_RANK_SOURCE}$`, "u");

/**
 * 一行の順位番号欄を表す。原文と番号の全角表記を保持する。
 *
 * | originalText | value | 付記の深さ |
 * | --- | --- | --- |
 * | ７（あ） | ["７（あ）"] | 0 |
 * | 付記２号 | ["２"] | 1 |
 * | 付記２号の付記３号（い） | ["２", "３（い）"] | 2 |
 */
export class Rank {
  /** 順位番号欄の原文と、番号・同順位記号を保持する。 */
  private constructor(
    readonly originalText: string,
    readonly value: readonly string[],
  ) {}

  /** 順位番号欄の主登記または付記を読み取る。書式が合わなければ null。 */
  static fromText(originalText: string): Rank | null {
    const text = originalText.replace(/[\s↩_]/g, "");

    if (MAIN_RANK_PATTERN.test(text)) {
      return new Rank(originalText, [text]);
    }

    const value: string[] = [];
    for (const part of text.split("の")) {
      const match = APPENDIX_RANK_PATTERN.exec(part);
      if (!match?.groups) return null;

      const { number, sameRank } = match.groups;
      value.push(number + (sameRank ?? ""));
    }

    return new Rank(originalText, value);
  }

  /** 順位番号欄が主登記の表記なら true を返す。 */
  get isMain(): boolean {
    const text = this.originalText.replace(/[\s↩_]/g, "");
    return !text.startsWith("付記");
  }

  /** 順位番号欄の原文に抹消を示す下線マーカーがあるかを返す。 */
  get isCanceled(): boolean {
    return this.originalText.includes("_");
  }

  /** 主登記は 0、付記登記は付記の深さを返す。 */
  getAppendixDepth(): number {
    return this.isMain ? 0 : this.value.length;
  }

  /** 主登記からこの行までの順位を返す。付記に主登記が渡されなければ null。 */
  getFullLocation(mainRank: Rank | null = null): readonly string[] | null {
    if (this.isMain) return this.value;
    if (!mainRank?.isMain) return null;

    return [...mainRank.value, ...this.value];
  }
}
