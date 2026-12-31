import type { PurposeChunk } from "./chunkPurposeText";

/** 目的欄に書かれた持分権者の指定を保持する。 */
export class PurposeShare {
  /**
   * 持分指定の原文チャンク、記載された名義人名、共有者全員・除外指定を保持する。
   * @param chunks 持分指定を構成する記載順のチャンク。
   * @param holderNames 目的欄に書かれた名義人名。except が true なら除外対象。
   * @param allCoOwners 「共有者全員」の指定があれば true。
   * @param except 「甲、乙を除く共有者全員」のような除外指定なら true。
   */
  private constructor(
    readonly chunks: readonly PurposeChunk[],
    readonly holderNames: readonly string[],
    readonly allCoOwners: boolean,
    readonly except: boolean,
  ) {}

  /**
   * １要素の先頭から、順位・権利に続く持分指定を記載順に読み取る。
   * @param chunks グループ化済みの１要素分のチャンク。取得順位の括弧は読まない。
   * @returns 名義人または共有者全員を指定した持分。指定を読めなければ null。
   */
  static fromChunks(chunks: readonly PurposeChunk[]): PurposeShare | null {
    // 「甲を除く共有者全員」のような括弧内の持分指定は、括弧外の順位・権利と同じグループに含める。
    let index = 0;
    // １番, 地上権 等をの除く
    if (chunks[index]?.kind === "rank") index++;
    if (chunks[index]?.kind === "right") index++;

    // 共有者名
    const nameChunk = chunks[index];
    const holderNames = nameChunk?.kind === "text" ? [nameChunk.text] : [];
    if (holderNames.length > 0) index++;

    // を除く
    const except = chunks[index]?.kind === "exceptSymbol";
    if (except) index++;

    // 共有者全員
    const allCoOwners = chunks[index]?.kind === "allCoOwnersSymbol";
    if (allCoOwners) index++;

    // 持分
    if (chunks[index]?.kind !== "shareSymbol") return null;
    if (holderNames.length === 0 && !allCoOwners) return null;
    if (except && (!allCoOwners || holderNames.length === 0)) return null;

    return new PurposeShare(chunks, holderNames, allCoOwners, except);
  }
}
