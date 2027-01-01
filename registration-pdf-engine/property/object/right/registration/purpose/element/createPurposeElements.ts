import type { ChunkElement } from "../chunk/ChunkElement";
import type { PurposeElement } from "./PurposeElement";

/**
 * チャンク要素の並びから、完成した目的の要素を生成する。
 * @param chunkElements 読点を含む記載順のチャンク要素。
 * @returns 主となる権利と行為を持つ目的の要素の配列。
 */
export function createPurposeElements(
  chunkElements: readonly ChunkElement[],
): PurposeElement[] {
  const groups = splitBySeparators(chunkElements);
  return groups.map((group): PurposeElement => {
    throw new Error(`PurposeElement の生成は未実装です（${group.length} 要素）。`);
  });
}

/**
 * 読点を境界として、記載順の要素を配列に分ける。
 * @param chunkElements 記載順のチャンク要素。
 * @returns 読点を除いた要素の配列。要素がなければ空配列。先頭・末尾・連続した読点による空の区間も保持する。
 */
export function splitBySeparators(
  chunkElements: readonly ChunkElement[],
): ChunkElement[][] {
  if (chunkElements.length === 0) return [];

  const groups: ChunkElement[][] = [];
  let current: ChunkElement[] = [];

  for (const element of chunkElements) {
    if (element.isSeparator()) {
      groups.push(current);
      current = [];
      continue;
    }
    current.push(element);
  }

  groups.push(current);
  return groups;
}

/**
 * 開始位置から、読点を挟まずに続く権利と、末尾の権利・行為を集める。
 * 権利同士の対象関係はまだ決めない。
 * @param chunkElements 記載順のチャンク要素。
 * @param startIndex 行為のない権利を持つ最初の要素の位置。
 * @returns 末尾の権利・行為までの要素。開始位置が不適切、読点や別の要素が挟まる、または末尾が見つからなければ null。
 */
export function collectRightChain(
  chunkElements: readonly ChunkElement[],
  startIndex: number = 0,
): ChunkElement[] | null {
  const first = chunkElements[startIndex];
  if (
    !first ||
    first.isSeparator() ||
    first.rightType === null ||
    first.actionType !== null
  ) {
    return null;
  }

  const chain = [first];
  for (let index = startIndex + 1; index < chunkElements.length; index++) {
    const element = chunkElements[index];
    if (element.isSeparator() || element.rightType === null) return null;

    chain.push(element);
    if (element.actionType !== null) return chain;
  }

  return null;
}
