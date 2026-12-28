import type { RightSection } from "../../../../physical/section/right/RightSection";
import { SectionType } from "../../../../physical/section/SectionType";
import {
  APPENDIX_RANK_SOURCE,
  RANK_NUMBER_SOURCE,
  SAME_RANK_SOURCE,
} from "../rank/Rank";
import type { Scope } from "./Scope";

const RANK_REFERENCE_AT_START = new RegExp(
  `^(?<section>甲区|乙区)?` +
    `(?<main>${RANK_NUMBER_SOURCE}(?:${SAME_RANK_SOURCE}番|番(?:${SAME_RANK_SOURCE})?))` +
    `(?<appendices>(?:の?${APPENDIX_RANK_SOURCE})*)`,
  "u",
);
const MAIN_RANK_MARKER = new RegExp(`番(?=${SAME_RANK_SOURCE}$|$)`, "u");
const APPENDIX_RANKS_IN_REFERENCE = new RegExp(APPENDIX_RANK_SOURCE, "gu");

// 括弧の前の「一部」も消費し、括弧の中の範囲だけを読み取る。
const SHARE_ACQUISITION_AT_START =
  /^(?:一部)?（(?<section>甲区|乙区)?順位(?<ranks>.+?)で登記した持分(?<scope>全部|一部)?）/u;

const SHARE_ACQUISITION_START = /（(?=(?:甲区|乙区)?順位)/gu;

/** 持分を取得した区と順位、その順位について指定された持分の範囲。 */
export type ShareAcquisition = {
  readonly sectionType: RightSection.type;
  readonly rankRefs: readonly RankReference[];
  readonly scope: Scope;
};

/** 登記の目的欄で指定された、主登記から始まる順位の参照先を表す。 */
export class RankReference {
  /** 順位指定の原文と、主登記から始まる番号の配列を保持する。 */
  private constructor(
    readonly originalText: string,
    readonly value: readonly string[],
  ) {}

  /**
   * 先頭の順位指定と残りを返す。順位指定がなければ null。
   * 例「乙区１番付記２号抵当権抹消」→「乙区１番付記２号」と「抵当権抹消」。
   */
  static readAtStart(
    text: string,
  ): { rankText: string; remainingText: string } | null {
    const match = RANK_REFERENCE_AT_START.exec(text);
    if (match === null) return null;

    const rankText = match[0];
    return { rankText, remainingText: text.slice(rankText.length) };
  }

  /** 文字列全体が順位指定なら true を返す。 */
  static canCreateFromText(text: string): boolean {
    return RANK_REFERENCE_AT_START.exec(text)?.[0] === text;
  }

  /** 順位指定全体を読み、主登記から順に番号を取り出す。読めなければ null。 */
  static fromText(text: string): RankReference | null {
    const match = RANK_REFERENCE_AT_START.exec(text);
    if (!match?.groups || match[0] !== text) return null;

    const { main, appendices } = match.groups;
    const mainNumber = main.replace(MAIN_RANK_MARKER, "");
    const value = [mainNumber];

    for (const appendix of appendices.matchAll(APPENDIX_RANKS_IN_REFERENCE)) {
      if (!appendix.groups) return null;

      const { number, sameRank } = appendix.groups;
      value.push(number + (sameRank ?? ""));
    }

    return new RankReference(text, value);
  }

  /** 先頭の取得順位指定と残りを返す。指定がなければ、または全順位を読み切れなければ null。 */
  static readShareAcquisitionAtStart(text: string): {
    acquisition: ShareAcquisition;
    remainingText: string;
  } | null {
    // chunksに分離
    // "一部（順位１番（あ）、２番で登記した持分）移転"
    // section: "甲区", ranks: "１番（あ）、２番", scope: "一部"
    const match = SHARE_ACQUISITION_AT_START.exec(text);
    if (!match?.groups) return null;

    const { section, ranks, scope } = match.groups;
    const rankRefs: RankReference[] = [];

    for (const rankText of ranks.split(/、|及び/u)) {
      const reference = RankReference.fromText(rankText);
      if (reference === null) return null;

      rankRefs.push(reference);
    }

    return {
      acquisition: {
        sectionType:
          section === "乙区" ? SectionType.OTSU_RIGHT : SectionType.KOU_RIGHT,
        rankRefs,
        scope: scope === "一部" ? "一部" : "全部",
      },
      remainingText: text.slice(match[0].length),
    };
  }

  /** 文字列内の取得順位指定を、原文上の位置とともに出現順で返す。 */
  static findShareAcquisitions(text: string): readonly {
    start: number;
    end: number;
    acquisition: ShareAcquisition;
  }[] {
    const acquisitions = [];

    for (const match of text.matchAll(SHARE_ACQUISITION_START)) {
      const start = match.index;
      if (start === undefined) continue;

      const result = RankReference.readShareAcquisitionAtStart(text.slice(start));
      if (result === null) continue;

      // 全文の長さから、取得順位を読んだ後に残った文字数を引く。
      const end = text.length - result.remainingText.length;
      acquisitions.push({ start, end, acquisition: result.acquisition });
    }

    return acquisitions;
  }
}
