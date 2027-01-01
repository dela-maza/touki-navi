import type { RightSection } from "../../../../../physical/section/right/RightSection";
import { SectionType } from "../../../../../physical/section/SectionType";
import type { PurposeChunk } from "../chunk/chunkPurposeText";
import { RankReference } from "../rank/RankReference";
import { PurposeScope } from "../scope";
import { PurposeParentheses } from "./PurposeParentheses";

/** 取得順位を読むときのグループ全体と、開き括弧の位置。 */
export type RankAcquisitionInput = {
  readonly chunks: readonly PurposeChunk[];
  readonly index: number;
};

/** 取得順位の括弧が占める範囲と、読み取った取得順位。終了位置は範囲に含む。 */
export type RankAcquisitionResult = {
  readonly startIndex: number;
  readonly endIndex: number;
  readonly acquisition: RankAcquisition;
};

/** 持分を取得した区・順位・範囲を保持する。 */
export class RankAcquisition extends PurposeParentheses {
  /**
   * 括弧内に明記された区と、取得順位・範囲を保持する。
   * @param matchedChunks 開き括弧から閉じ括弧までのチャンク。
   * @param sectionType 明記された区。省略されていれば null。
   * @param rankRefs 記載順の取得順位。
   * @param scope 取得順位で指定された持分の全部・一部。
   */
  private constructor(
    matchedChunks: readonly PurposeChunk[],
    readonly sectionType: RightSection.type | null,
    readonly rankRefs: readonly RankReference[],
    readonly scope: PurposeScope,
  ) {
    super(matchedChunks, "acquisition");
  }

  /**
   * 指定された開き括弧から１組を切り出し、内側を定型句として順に読み取る。
   * 「甲区　順位　２０番　、　２１番　、　２６番　で登記した　持分」は甲区と順位３件を保持する。
   * @param input グループ全体と、現在見ている開き括弧の添字。
   * @returns 括弧の開始・終了位置と取得順位。括弧内を読み切れなければ null。
   */
  static fromChunks({
    chunks,
    index: startIndex,
  }: RankAcquisitionInput): RankAcquisitionResult | null {
    if (chunks[startIndex]?.text !== "（") return null;

    const endIndex = chunks.findIndex(
      (chunk, position) => position > startIndex && chunk.text === "）",
    );
    if (endIndex === -1) return null;

    const matchedChunks = chunks.slice(startIndex, endIndex + 1);
    const innerChunks = matchedChunks.slice(1, -1);
    let index = 0;
    let sectionType: RightSection.type | null = null;

    // 甲区・乙区の別
    const sectionChunk = innerChunks[index];
    if (sectionChunk?.kind === "sectionType") {
      if (sectionChunk.text === "甲区") {
        sectionType = SectionType.KOU_RIGHT;
      } else if (sectionChunk.text === "乙区") {
        sectionType = SectionType.OTSU_RIGHT;
      } else {
        return null;
      }
      index++;
    }

    const rankSymbol = innerChunks[index];
    if (rankSymbol?.kind !== "rankSymbol" || rankSymbol.text !== "順位") {
      return null;
    }
    index++;

    // 順位
    const rankRefs: RankReference[] = [];
    while (true) {
      const chunk = innerChunks[index];
      if (chunk?.kind !== "rank") return null; // ここで順位が読めなければ失敗

      const rankRef = RankReference.fromText(chunk.text);
      if (rankRef === null) return null;
      rankRefs.push(rankRef);
      index++;

      const next = innerChunks[index];
      if (next?.kind !== "separator" || next.text !== "、") break;
      index++;
    }

    const registered = innerChunks[index];
    if (registered?.kind !== "text" || registered.text !== "で登記した") {
      return null;
    }
    index++;

    const share = innerChunks[index];
    if (share?.kind !== "shareSymbol" || share.text !== "持分") {
      return null;
    }
    index++;

    let scope = PurposeScope.ALL;
    const scopeChunk = innerChunks[index];
    if (scopeChunk?.kind === "scope") {
      const parsedScope = PurposeScope.fromChunk(scopeChunk);
      if (parsedScope === null) return null;
      scope = parsedScope;
      index++;
    }

    if (index !== innerChunks.length) return null;
    const acquisition = new RankAcquisition(
      matchedChunks,
      sectionType,
      rankRefs,
      scope,
    );
    return { startIndex, endIndex, acquisition };
  }
}
