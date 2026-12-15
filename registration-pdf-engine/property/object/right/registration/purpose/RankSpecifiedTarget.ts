import { RightType } from "../../constants/RightType";

const OWNERSHIP_SHARE_TARGET_PATTERN =
  // 安藤幸男持分（甲区順位２０番、２１番、２６番で登記した持分）抵当権設定
  // 安藤幸男持分（順位２０番、２１番、２６番で登記した持分一部）移転

  /^(?<holders>[^（）]+?)持分(?:全部|一部)?（(?<section>甲区|乙区)?順位(?<ranks>[０-９]+番(?:(?:、|及び)[０-９]+番)*)で登記した持分(?<scope>全部|一部)?）$/;

/** 登記の目的欄で取得順位を指定された対象を表す。 */
export class RankSpecifiedTarget {
  /** 入力の原文と、そこから読み取った権利・名義人・取得順位・指定された持分の範囲を保持する。 */
  private constructor(
    readonly originalText: string,
    readonly rightType: RightType,
    readonly holderNames: readonly string[],
    readonly section: "甲区" | "乙区",
    readonly rankNumbers: readonly string[],
    readonly actionScope: "全部" | "一部",
  ) {}

  /**
   * 閉じ括弧までの取得順位と、その持分に対する範囲を読み取る。
   * 範囲が省略されていれば全部として扱い、書式に合わなければ null を返す。
   */
  static fromText(originalText: string): RankSpecifiedTarget | null {
    const closingBracketIndex = originalText.indexOf("）");
    if (closingBracketIndex === -1) return null;
    // originalTextの例
    // 安藤幸男持分（甲区順位２０番、２１番、２６番で登記した持分）抵当権設定
    // 安藤幸男持分（順位２０番、２１番、２６番で登記した持分）全部・一部移転
    // 閉じ括弧を残し、その後ろの「移転」や「抵当権設定」を解析対象から外す。
    const targetText = originalText.slice(0, closingBracketIndex + 1);
    const match = targetText.match(OWNERSHIP_SHARE_TARGET_PATTERN);
    if (!match?.groups) return null;

    const { holders, section, ranks, scope } = match.groups;
    const holderNames = holders.split(/、|及び/);
    if (holderNames.some((name) => name === "")) return null;

    const rankNumbers = ranks.split(/、|及び/).map((rank) => rank.slice(0, -1));

    // 所有権の持分の順位指定では、区の省略を甲区として扱う。
    const targetSection = section === "乙区" ? "乙区" : "甲区";
    const actionScope = scope === "一部" ? "一部" : "全部";

    return new RankSpecifiedTarget(
      originalText,
      RightType.OWNERSHIP,
      holderNames,
      targetSection,
      rankNumbers,
      actionScope,
    );
  }
}
