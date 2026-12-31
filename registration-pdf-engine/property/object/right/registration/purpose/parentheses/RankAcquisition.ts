import type { RightSection } from "../../../../../physical/section/right/RightSection";
import { SectionType } from "../../../../../physical/section/SectionType";
import type { PurposeChunk } from "../chunkPurposeText";
import { RankReference } from "../rank/RankReference";
import { PurposeParentheses } from "./PurposeParentheses";

/** 持分を取得した区・順位・範囲を保持する。 */
export class RankAcquisition extends PurposeParentheses {
  /**
   * 括弧内に明記された区と、取得順位・範囲を保持する。
   * @param chunks 括弧を除いた内側のチャンク。
   * @param sectionType 明記された区。省略されていれば null。
   * @param rankRefs 記載順の取得順位。
   * @param scope 取得順位で指定された持分の範囲。
   */
  private constructor(
    chunks: readonly PurposeChunk[],
    readonly sectionType: RightSection.type | null,
    readonly rankRefs: readonly RankReference[],
    readonly scope: "全部" | "一部",
  ) {
    super(chunks, "acquisition");
  }

  /**
   * 括弧内のチャンクを定型句として順に読み取る。
   * 「甲区　順位　２０番　、　２１番　、　２６番　で登記した　持分」は甲区と順位３件を保持する。
   * @param innerChunks 括弧を除いた、記載順のチャンク。
   * @returns 全チャンクを読み切れた場合の取得順位。それ以外は null。
   */
  static fromChunks(
    innerChunks: readonly PurposeChunk[],
  ): RankAcquisition | null {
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

    let scope: "全部" | "一部" = "全部";
    const scopeChunk = innerChunks[index];
    if (scopeChunk?.kind === "scope") {
      if (scopeChunk.text !== "全部" && scopeChunk.text !== "一部") {
        return null;
      }
      scope = scopeChunk.text;
      index++;
    }

    if (index !== innerChunks.length) return null;
    return new RankAcquisition(innerChunks, sectionType, rankRefs, scope);
  }
}
