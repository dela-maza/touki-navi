import { ShareFraction } from "../../../../../../shared/share/ShareFraction";
import { findActionAtEnd, type RightActionType } from "../../constants/ActionType";
import { findRightAtStart, type RightType } from "../../constants/RightType";
import type { PurposeChunk } from "./chunkPurposeText";
import { RankAcquisition } from "./parentheses/RankAcquisition";
import { replacePurposeParentheses } from "./parentheses/PurposeParentheses";
import { PurposeShare } from "./PurposeShare";
import { RankReference } from "./rank/RankReference";

/** １つのチャンクグループから直接読み取れる情報を保持する。 */
export class ChunkElement {
  readonly kind: "ActionRight" | "TargetRight" | null = null;

  /**
   * 元のチャンクと、読み取れた順位・権利・動作・範囲・分数・取得順位・持分を保持する。
   * @param chunks この要素に属する記載順のチャンク。
   * @param rankRef 括弧外の順位。読めないか指定がなければ null。
   * @param rightType 括弧外の権利。読めないか指定がなければ null。
   * @param actionType 括弧外の動作。読めないか指定がなければ null。
   * @param scope 全部・一部の指定。なければ null。
   * @param fraction 分数の指定。読めないか指定がなければ null。
   * @param acquisition 括弧内の取得順位。読めないか指定がなければ null。
   * @param share 持分権者または共有者全員の指定。読めなければ null。
   */
  private constructor(
    readonly chunks: readonly PurposeChunk[],
    readonly rankRef: RankReference | null,
    readonly rightType: RightType | null,
    readonly actionType: RightActionType | null,
    readonly scope: "全部" | "一部" | null,
    readonly fraction: ShareFraction | null,
    readonly acquisition: RankAcquisition | null,
    readonly share: PurposeShare | null,
  ) {}

  /**
   * 通常のチャンクグループから、単独で確定できる値・取得順位・持分指定を読む。
   * @param chunks 読点だけのグループを除いた、１要素分のチャンク。
   * @returns 元のチャンクと読み取れた値を持つ要素。
   */
  static fromChunks(chunks: readonly PurposeChunk[]): ChunkElement {
    let rankRef: RankReference | null = null;
    let rightType: RightType | null = null;
    let actionType: RightActionType | null = null;
    let scope: "全部" | "一部" | null = null;
    let fraction: ShareFraction | null = null;
    let acquisition: RankAcquisition | null = null;
    const share = PurposeShare.fromChunks(chunks);

    for (const part of replacePurposeParentheses(chunks)) {
      if ("chunks" in part) {
        if (part.kind === "acquisition") {
          acquisition = RankAcquisition.fromChunks(part.chunks);
        }
        continue;
      }

      switch (part.kind) {
        case "rank":
          rankRef = RankReference.fromText(part.text);
          break;
        case "right":
          rightType = findRightAtStart(part.text);
          break;
        case "action":
          actionType = findActionAtEnd(part.text);
          break;
        case "scope":
          if (part.text === "全部" || part.text === "一部") {
            scope = part.text;
          }
          break;
        case "fraction":
          fraction = ShareFraction.fromText(part.text);
          break;
      }
    }

    return new ChunkElement(
      chunks,
      rankRef,
      rightType,
      actionType,
      scope,
      fraction,
      acquisition,
      share,
    );
  }
}
