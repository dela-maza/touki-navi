import { buildPurposeChunkGroups } from "./buildPurposeChunkGroups";
import { ChunkElement } from "./ChunkElement";
import { chunkPurposeText, classifyPurposeChunks } from "./chunkPurposeText";

/** 目的欄のチャンクをグループ化し、単独で読める値を要素にする。 */
export class PurposeChunkResolver {
  /**
   * 目的欄を分割・分類・グループ化し、読点も含めて要素にする。
   * @param purposeText 解析対象の目的欄の文字列。
   * @returns 記載順の要素。持分の前へ移せる text がなければ null。
   */
  static resolve(purposeText: string): ChunkElement[] | null {
    const chunks = chunkPurposeText(purposeText);
    const purposeChunks = classifyPurposeChunks(chunks);
    const groups = buildPurposeChunkGroups(purposeChunks);
    if (groups === null) return null;

    return groups.map((group) => ChunkElement.fromChunks(group));
  }
}
