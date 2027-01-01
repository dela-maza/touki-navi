import type { PurposeChunk } from "./chunk/chunkPurposeText";

/** 目的欄に記載された「全部」「一部」の別を保持する。 */
export class PurposeScope {
  /** 範囲の明記がない取得順位で使う「全部」。 */
  static readonly ALL = new PurposeScope("全部");

  /**
   * 目的欄に明記された範囲の別を保持する。
   * @param value 「全部」または「一部」。
   */
  private constructor(readonly value: "全部" | "一部") {}

  /**
   * 範囲を示す１チャンクから値を読む。
   * @param chunk 目的欄から分類されたチャンク。
   * @returns 「全部」「一部」の指定。scope 以外、または値が一致しなければ null。
   */
  static fromChunk(chunk: PurposeChunk): PurposeScope | null {
    if (chunk.kind !== "scope") return null;
    if (chunk.text !== "全部" && chunk.text !== "一部") return null;

    return new PurposeScope(chunk.text);
  }
}
