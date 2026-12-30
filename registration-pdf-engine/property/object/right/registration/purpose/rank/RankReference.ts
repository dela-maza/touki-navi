import {
  APPENDIX_RANK_SOURCE,
  RANK_NUMBER_SOURCE,
  SAME_RANK_SOURCE,
} from "../../rank/Rank";

const RANK_REFERENCE_SOURCE =
  `(?<section>甲区|乙区)?` +
  `(?<main>${RANK_NUMBER_SOURCE}(?:${SAME_RANK_SOURCE}番|番(?:${SAME_RANK_SOURCE})?))` +
  `(?<appendices>(?:の?${APPENDIX_RANK_SOURCE})*)`;

const RANK_REFERENCE_AT_START = new RegExp(`^${RANK_REFERENCE_SOURCE}`, "u");
const RANK_REFERENCES_IN_TEXT = new RegExp(RANK_REFERENCE_SOURCE, "gu");
const MAIN_RANK_MARKER = new RegExp(`番(?=${SAME_RANK_SOURCE}$|$)`, "u");
const APPENDIX_RANKS_IN_REFERENCE = new RegExp(APPENDIX_RANK_SOURCE, "gu");

/** 登記の目的欄で指定された、主登記から始まる順位の参照先を表す。 */
export class RankReference {
  /** 順位指定の原文と、主登記から始まる番号の配列を保持する。 */
  private constructor(
    readonly originalText: string,
    readonly value: readonly string[],
  ) {}

  /**
   * 先頭の順位指定と残りを返す。先頭に甲区・乙区の別または、順位指定がなければ null。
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

  /**
   * 順位表記とその前後の文字列を記載順に返す。空文字は除く。
   * 「順位１番（あ）、２番」→「順位」「１番（あ）」「、」「２番」。
   */
  static splitByRank(text: string): string[] {
    const parts: string[] = [];
    let end = 0;

    for (const match of text.matchAll(RANK_REFERENCES_IN_TEXT)) {
      const rankText = match[0];
      const start = match.index;

      parts.push(text.slice(end, start));
      parts.push(rankText);
      end = start + rankText.length;
    }

    parts.push(text.slice(end));
    return parts.filter((part) => part !== "");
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

  /** 順位一覧を記載順に返す。１件でも読めなければ null。 */
  // "１番、２番抵当権抹消" →　["１", "２"]
  static listFromText(text: string): RankReference[] | null {
    const ranks: RankReference[] = [];

    for (const rankText of text.split(/、|及び/u)) {
      const rank = RankReference.fromText(rankText);
      if (rank === null) return null;

      ranks.push(rank);
    }

    return ranks;
  }
}
