import { removeSpacesAndLineBreaks } from "../../../../../../shared/text/removeSpaces";
import { findRightAtStart, RightType } from "../../constants/RightType";
import { RankReference } from "./rank/RankReference";
import { readShareAtStart, type PurposeShare } from "./share/readShareHoldersAtStart";

/**
 * 登記の目的欄で指定された権利と、その持分の情報を保持する。
 *
 * 「１番地上権甲某、乙某持分（甲区順位２０番、２１番で登記した持分一部）抵当権設定」
 * なら、対象は１番の地上権、持分名義人は甲某と乙某、取得順位は甲区２０番と２１番。
 * exceptTargetText は「抵当権設定」。
 */
export class PurposeReference {
  /** 対象の権利・順位と持分の指定を保持する。持分の指定がなければ share は null。 */
  constructor(
    readonly originalPurposeText: string,
    readonly exceptTargetText: string, // 権利の指定を読み終えた位置から先の文字列。動作や次の権利の指定を読むために使う。
    readonly rightType: RightType | null,
    readonly rightRankText: string | null,
    readonly share: PurposeShare | null,
  ) {}

  /** 順位または持分で指定された対象を読む。どちらの指定もなければ null。 */
  static fromPurposeText(originalPurposeText: string): PurposeReference | null {
    const reference = PurposeReference.fromText(originalPurposeText);
    if (reference === null) return null;

    const hasRank = reference.rightRankText !== null;
    const hasShare = reference.share !== null;
    return hasRank || hasShare ? reference : null;
  }

  /**
   * 先頭から区分付きの順位と権利の指定を読み、残りを保持する。
   * @param originalPurposeText 解析対象の目的欄の原文。
   * @returns 読み取った権利の指定。権利を読めなければ null。
   */
  static fromText(originalPurposeText: string): PurposeReference | null {
    // 原文を保持し、照合に使う文字列からだけ空白と改行を取り除く。
    let remainingText = removeSpacesAndLineBreaks(originalPurposeText);

    // 「乙区１番付記２号」のような順位表記を切り出し、続く権利名を読む。
    const sectionPrefix = /^(甲区|乙区)/u.exec(remainingText)?.[0] ?? "";
    const rankMatch = RankReference.readAtStart(
      remainingText.slice(sectionPrefix.length),
    );
    const rightRankText = rankMatch === null ? null : sectionPrefix + rankMatch.rankText;
    remainingText = rankMatch?.remainingText ?? remainingText;

    // "地上権" + 甲某、乙某持分（甲区順位２０番、２１番で登記した持分一部）抵当権設定
    let rightType = findRightAtStart(remainingText);
    if (rightRankText !== null && rightType === null) return null;

    if (rightType !== null) {
      // 甲某、乙某持分（甲区順位２０番、２１番で登記した持分一部）抵当権設定
      remainingText = remainingText.slice(rightType.length);
    }

    const shareMatch = readShareAtStart(remainingText);
    const share = shareMatch?.share ?? null;
    remainingText = shareMatch?.remainingText ?? remainingText;

    // 「甲某持分」のように対象の権利が省略されていれば、所有権の持分とする。
    if (share && share.holders.length > 0) rightType ??= RightType.OWNERSHIP;
    if (rightType === null) return null;

    // 対象を読み終えた位置から先を、権利名と動作の読み取りに渡す。
    return new PurposeReference(
      originalPurposeText,
      remainingText,
      rightType,
      rightRankText,
      share,
    );
  }
}
