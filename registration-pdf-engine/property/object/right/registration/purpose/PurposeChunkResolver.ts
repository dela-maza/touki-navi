import { findActionAtEnd, type RightActionType } from "../../constants/ActionType";
import { findRightAtStart, type RightType } from "../../constants/RightType";
import {
  chunkPurposeText,
  classifyPurposeChunks,
  type PurposeChunk,
} from "./chunkPurposeText";
import type { RankAcquisition } from "./rank/RankAcquisition";
import { RankReference } from "./rank/RankReference";
import type { PurposeShareHolder } from "./share/PurposeShareHolder";

/** 一まとまりから読み取った順位・権利・持分・取得順位・動作。 */
type ChunkElement = {
  readonly kind: "item";
  text: string[];
  rankRef: RankReference | null;
  rightType: RightType | null;
  share: PurposeShareHolder | null;
  acquisition: RankAcquisition | null;
  actionType: RightActionType | null;
};
const emptyChunkElement: ChunkElement = {
  kind: "item",
  text: [],
  rankRef: null,
  rightType: null,
  share: null,
  acquisition: null,
  actionType: null,
};
const positions = {
  rank: 0,
  right: 1,
  share: 2,
  acquisition: 3,
  action: 4,
  scope: null,
  fraction: null,
  separator: null,
  text: null,
} as const satisfies Record<PurposeChunk["kind"], number | null>;

/** 目的欄から読み取った要素を、記載順に Item へ格納する。 */
export class PurposeChunkResolver {
  /**
   * 目的欄を分割・分類し、記載順の要素へまとめる。
   * @param purposeText 解析対象の目的欄の文字列。
   * @returns 区切りごとの要素の配列。権利と動作を読み取る。
   */
  static resolve(purposeText: string): ChunkElement[] {
    const chunks = chunkPurposeText(purposeText);
    const purposeChunks = classifyPurposeChunks(chunks);
    return PurposeChunkResolver.createChunkElements(purposeChunks);
  }

  /**
   * 分類済みチャンクを読み、括弧外の読点または位置が戻る箇所で要素を区切る。
   * @param purposeChunks 記載順に分類された目的欄のチャンク。
   * @returns 区切りごとに作った要素の配列。権利と動作を読み取る。
   */
  private static createChunkElements(
    purposeChunks: readonly PurposeChunk[],
  ): ChunkElement[] {
    const chunkElements: ChunkElement[] = [];
    let curElement: ChunkElement = { ...emptyChunkElement, text: [] };
    let hasContent = false;
    let inParentheses = false;
    let curPosition = -1;

    for (const chunk of purposeChunks) {
      if (chunk.text === "（") {
        inParentheses = true;
        curElement.text.push(chunk.text);
        hasContent = true;
        curPosition = Math.max(curPosition, positions.share);
        continue;
      }
      if (inParentheses) {
        curElement.text.push(chunk.text);
        hasContent = true;
        if (chunk.text === "）") inParentheses = false;
        continue;
      }

      if (chunk.text === "、") {
        if (hasContent) chunkElements.push(curElement);
        curElement = { ...emptyChunkElement, text: [] };
        hasContent = false;
        curPosition = -1;
        continue;
      }

      const nextPos = positions[chunk.kind];
      if (nextPos !== null && nextPos <= curPosition) {
        if (hasContent) chunkElements.push(curElement);
        curElement = { ...emptyChunkElement, text: [] };
        hasContent = false;
        curPosition = -1;
      }

      curElement.text.push(chunk.text);
      hasContent = true;
      if (nextPos !== null) curPosition = nextPos;

      switch (chunk.kind) {
        case "right":
          curElement.rightType = findRightAtStart(chunk.text);
          break;
        case "action":
          curElement.actionType = findActionAtEnd(chunk.text);
          break;
      }
    }

    if (hasContent) chunkElements.push(curElement);
    return chunkElements;
  }
}
