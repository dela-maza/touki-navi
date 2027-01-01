import type { PurposeChunk } from "./chunk/chunkPurposeText";

/** 持分を読むときのグループ全体と、目印となる「持分」の位置。 */
export type PurposeShareInput = {
  readonly chunks: readonly PurposeChunk[];
  readonly index: number;
};

/** 持分指定が占める範囲と、読み取った持分。終了位置は範囲に含む。 */
export type PurposeShareResult = {
  readonly startIndex: number;
  readonly endIndex: number;
  readonly share: PurposeShare;
};

/** 目的欄に書かれた持分権者の指定を保持する。 */
export class PurposeShare {
  /**
   * 持分指定の原文チャンク、記載された名義人名、共有者全員・除外指定を保持する。
   * @param matchedChunks 持分指定を構成する記載順のチャンク。
   * @param holderName 目的欄に書かれた名義人名。省略時は null、except が true なら除外対象。
   * @param allCoOwners 「共有者全員」の指定があれば true。
   * @param except 「甲、乙を除く共有者全員」のような除外指定なら true。
   */
  private constructor(
    readonly matchedChunks: readonly PurposeChunk[],
    readonly holderName: string | null,
    readonly allCoOwners: boolean,
    readonly except: boolean,
  ) {}

  /**
   * 「持分」の位置から前を調べ、同じグループ内の持分指定だけを読み取る。
   * @param input グループ全体と、現在見ている shareSymbol の添字。
   * @returns 持分指定の開始・終了位置と値。名義人または共有者全員を読めなければ null。
   */
  static fromChunks({
    chunks,
    index,
  }: PurposeShareInput): PurposeShareResult | null {
    if (chunks[index]?.kind !== "shareSymbol") return null;

    let previousIndex = index - 1;
    // 共有者全員 , 持分
    const allCoOwners = chunks[previousIndex]?.kind === "allCoOwnersSymbol";
    if (allCoOwners) previousIndex--;
    // 乙 , を , 除く , 共有者全員 , 持分
    const except = chunks[previousIndex]?.kind === "exceptSymbol";
    if (except) previousIndex--;

    // "乙" , を , 除く , 共有者全員 , 持分
    const nameChunk = chunks[previousIndex];
    const holderName = nameChunk?.kind === "text" ? nameChunk.text : null;
    if (holderName !== null) previousIndex--;

    if (holderName === null && !allCoOwners) return null;
    if (except && (!allCoOwners || holderName === null)) return null;

    const startIndex = previousIndex + 1;
    const share = new PurposeShare(
      chunks.slice(startIndex, index + 1),
      holderName,
      allCoOwners,
      except,
    );
    return { startIndex, endIndex: index, share };
  }
}
