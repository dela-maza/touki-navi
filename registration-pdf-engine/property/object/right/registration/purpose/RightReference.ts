import { removeSpacesAndLineBreaks } from "../../../../../../shared/text/removeSpaces";
import { findRightAtStart, RightType } from "../../constants/RightType";
import { readScopeAtStart, type Scope } from "./Scope";

const TARGET_RANK_PATTERN =
  /^(?<section>甲区|乙区)?(?<rank>[０-９]+番(?:付記[０-９]+号)*)/u;

// (?!、) は否定先読み。直後に「、」がある「持分」では止まらず、読点自体は消費しない。
// 「甲某持分、乙某持分（…）」なら、最後の「持分」までを名義人の指定として読む。
const TARGET_SHARE_PATTERN = /^(?<holders>[^（）]+?)持分(?!、)/u;

const SHARE_ACQUISITION_PATTERN =
  /^（(?<section>甲区|乙区)?順位(?<ranks>[０-９]+番(?:(?:、|及び)[０-９]+番)*)で登記した持分(?<scopeText>[^（）]*)）/u;

/**
 * 登記の目的欄で指定された権利と、その持分の情報を保持する。
 *
 * 「１番地上権甲某、乙某持分（甲区順位２０番、２１番で登記した持分一部）抵当権設定」
 * なら、対象は１番の地上権、持分名義人は甲某と乙某、取得順位は甲区２０番と２１番。
 * shareScope は「一部」、exceptTargetText は「抵当権設定」。
 */
export class RightReference {
  /** 対象の権利・順位、持分を取得した区と順位、名義人、持分の範囲を保持する。 */
  constructor(
    readonly originalPurposeText: string,
    readonly exceptTargetText: string,
    readonly rightType: RightType | null,
    readonly rightRankText: string | null,
    readonly shareAcquisitionSection: "甲区" | "乙区" | null,
    readonly shareAcquisitionRanks: readonly string[],
    readonly shareHolderNames: readonly string[],
    readonly shareScope: Scope | null,
  ) {}

  /** 順位または持分で指定された対象を読む。どちらの指定もなければ null。 */
  static fromPurposeText(originalPurposeText: string): RightReference | null {
    const reference = RightReference.fromText(originalPurposeText);
    if (reference === null) return null;

    const hasRank = reference.rightRankText !== null;
    const hasShare = reference.shareHolderNames.length > 0;
    return hasRank || hasShare ? reference : null;
  }

  /** 文字列の先頭から権利の指定を１つ読み、残りを保持する。読めなければ null。 */
  static fromText(originalPurposeText: string): RightReference | null {
    // 原文を保持し、照合に使う文字列からだけ空白と改行を取り除く。
    let remainingText = removeSpacesAndLineBreaks(originalPurposeText);

    // 「乙区１番付記２号」など、区を含む順位表記を丸ごと保持する。
    const rankMatch = TARGET_RANK_PATTERN.exec(remainingText);
    const rightRankText = rankMatch?.[0] ?? null;

    if (rightRankText !== null) {
      remainingText = remainingText.slice(rightRankText.length);
    }

    let rightType = findRightAtStart(remainingText);
    if (rightRankText !== null && rightType === null) return null;

    if (rightType !== null) {
      remainingText = remainingText.slice(rightType.length);
    }

    // 「地上権抵当権甲某持分」なら、抵当権から先は次の権利の指定として残す。
    const nextRightType = findRightAtStart(remainingText);
    const shareMatch =
      nextRightType === null ? TARGET_SHARE_PATTERN.exec(remainingText) : null;

    // 甲某、乙某持分 も 甲某持分、乙某持分 も ["甲某", "乙某"]とする。
    // 「、」で名義人を分け、各名義人に付いた「持分」を外す。取得順位の括弧は後で読む。
    const shareHolderNames =
      shareMatch?.groups?.holders
        .split("、")
        .map((name) => name.replace(/持分$/u, "")) ?? [];

    if (shareMatch) {
      remainingText = remainingText.slice(shareMatch[0].length);
      // 「甲某持分」のように対象の権利が省略されていれば、所有権の持分とする。
      rightType ??= RightType.OWNERSHIP;
    }

    if (rightType === null) return null;

    // 括弧内には、持分を取得した登記の順位が記載される。先頭の権利の順位とは別に持つ。
    const acquisitionMatch = shareMatch
      ? SHARE_ACQUISITION_PATTERN.exec(remainingText)
      : null;
    let shareAcquisitionSection: "甲区" | "乙区" | null = null;
    let shareAcquisitionRanks: string[] = [];
    let shareScope: Scope | null = null;

    if (acquisitionMatch?.groups) {
      const { section, ranks, scopeText } = acquisitionMatch.groups;
      const scopeMatch = readScopeAtStart(scopeText);

      // 「持分」の直後から閉じ括弧までは、空か範囲表記だけを受け付ける。
      if (scopeText === "" || scopeMatch?.remainingText === "") {
        // 括弧内で区の記載がなければ甲区、範囲の記載がなければ全部として読む。
        shareAcquisitionSection = section === "乙区" ? "乙区" : "甲区";
        shareAcquisitionRanks = ranks
          .split(/、|及び/)
          .map((rank) => rank.slice(0, -1));
        shareScope = scopeMatch?.scope ?? "全部";
        remainingText = remainingText.slice(acquisitionMatch[0].length);
      }
    }

    // 対象を読み終えた位置から先を、権利名と動作の読み取りに渡す。
    return new RightReference(
      originalPurposeText,
      remainingText,
      rightType,
      rightRankText,
      shareAcquisitionSection,
      shareAcquisitionRanks,
      shareHolderNames,
      shareScope,
    );
  }
}
