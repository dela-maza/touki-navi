import type { RightSection } from "../../../../../physical/section/right/RightSection";
import { SectionType } from "../../../../../physical/section/SectionType";
import { RankReference } from "./RankReference";

// 括弧の前後の定型句をまとめて読み、区と取得順位を取り出す。
const SHARE_ACQUISITION_AT_START =
  /^(?:一部)?（(?<section>甲区|乙区)?順位(?<ranks>.+?)で登記した持分(?:全部|一部)?）/u;

const SHARE_ACQUISITION_START = /（(?=(?:甲区|乙区)?順位)/gu;

/** 持分を取得した区と、その区の取得順位一覧を表す。 */
export class RankAcquisition {
  /** 取得した区と、読み取った順位を記載順に保持する。 */
  private constructor(
    readonly sectionType: RightSection.type,
    readonly rankRefs: readonly RankReference[],
  ) {}

  /** 先頭の取得順位指定と残りを返す。指定がなければ、または全順位を読み切れなければ null。 */
  static readAtStart(text: string): {
    acquisition: RankAcquisition;
    remainingText: string;
  } | null {
    // 「一部（順位１番（あ）、２番で登記した持分一部）移転」なら、
    // 取得順位は「１番（あ）」「２番」、残りは「移転」。区の指定がなければ甲区。
    const match = SHARE_ACQUISITION_AT_START.exec(text);
    if (!match?.groups) return null;

    const { section, ranks } = match.groups;
    const rankRefs = RankReference.listFromText(ranks);
    if (rankRefs === null) return null;

    const sectionType =
      section === "乙区" ? SectionType.OTSU_RIGHT : SectionType.KOU_RIGHT;
    return {
      acquisition: new RankAcquisition(sectionType, rankRefs),
      remainingText: text.slice(match[0].length),
    };
  }

  /** 文字列内の取得順位指定を、原文上の位置とともに出現順で返す。 */
  static findInText(text: string): readonly {
    start: number;
    end: number;
    acquisition: RankAcquisition;
  }[] {
    const acquisitions = [];

    for (const match of text.matchAll(SHARE_ACQUISITION_START)) {
      const start = match.index;
      if (start === undefined) continue;

      const result = RankAcquisition.readAtStart(text.slice(start));
      if (result === null) continue;

      // 全文の長さから、取得順位を読んだ後に残った文字数を引く。
      const end = text.length - result.remainingText.length;
      acquisitions.push({ start, end, acquisition: result.acquisition });
    }

    return acquisitions;
  }
}
