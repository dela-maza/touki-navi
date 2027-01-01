import { ShareFraction } from "../../../../../../../shared/share/ShareFraction";
import {
  findActionAtEnd,
  type RightActionType,
} from "../../../constants/ActionType";
import { findRightAtStart, RightType } from "../../../constants/RightType";
import type { PurposeChunk } from "./chunkPurposeText";
import { RankAcquisition } from "../parentheses/RankAcquisition";
import { PurposeShare } from "../PurposeShare";
import { RankReference } from "../rank/RankReference";
import { PurposeScope } from "../scope";

const chunkElementFields = [
  "rankRef",
  "rightType",
  "share",
  "acquisition",
  "scope",
  "fraction",
  "actionType",
] as const;

type ChunkElementField = (typeof chunkElementFields)[number];
type ChunkElementRightKind = "ActionRight" | "TargetRight";

/** １つのチャンクグループから直接読み取れる情報を保持する。 */
export class ChunkElement {
  /**
   * 元のチャンクと、読み取れた順位・権利・動作・範囲・分数・取得順位・持分を保持する。
   * @param chunks この要素に属する記載順のチャンク。
   * @param rankRef 括弧外の順位。読めないか指定がなければ null。
   * @param rightType 括弧外の権利。読めないか指定がなければ null。
   * @param actionType 括弧外の動作。読めないか指定がなければ null。
   * @param scope 全部・一部の指定を表すオブジェクト。なければ null。
   * @param fraction 分数の指定。読めないか指定がなければ null。
   * @param acquisition 括弧内の取得順位。読めないか指定がなければ null。
   * @param share 持分権者または共有者全員の指定。読めなければ null。
   * @param kind 読点なら separator。それ以外は意味を確定するまで null。
   */
  private constructor(
    readonly chunks: readonly PurposeChunk[],
    readonly rankRef: RankReference | null,
    readonly rightType: RightType | null,
    readonly actionType: RightActionType | null,
    readonly scope: PurposeScope | null,
    readonly fraction: ShareFraction | null,
    readonly acquisition: RankAcquisition | null,
    readonly share: PurposeShare | null,
    private currentKind: ChunkElementRightKind | "separator" | null,
  ) {}

  /**
   * 現在判定されている権利の役割、または読点の種類を返す。
   * @returns 行為を伴う権利、対象となる権利、読点の種類。未判定なら null。
   */
  get kind(): ChunkElementRightKind | "separator" | null {
    return this.currentKind;
  }

  /**
   * 読点以外の要素に、判定した権利の役割を付与する。
   * @param kind 行為を伴う権利、または対象となる権利の種類。
   * @returns 戻り値はない。
   * @throws 読点に権利の役割を付与しようとした場合。
   */
  assignRightKind(kind: ChunkElementRightKind): void {
    if (this.isSeparator()) {
      throw new Error("読点に権利の役割は付与できません。");
    }
    this.currentKind = kind;
  }

  /**
   * 原文から読み取れたプロパティの名前を返す。
   * @returns 値が null でないプロパティ名の配列。なければ空配列。
   */
  getPresentFields(): ChunkElementField[] {
    return chunkElementFields.filter((field) => this[field] !== null);
  }

  /**
   * この要素が独立した読点かどうかを返す。
   * @returns 読点１つの要素なら true。それ以外は false。
   */
  isSeparator(): boolean {
    return this.kind === "separator";
  }

  /**
   * チャンクを記載順に走査し、単独で確定できる値と持分指定を読む。
   * 権利名がない持分指定は所有権として扱う。取得順位の括弧を読み、
   * その他の括弧は閉じ括弧まで読み飛ばす。
   * @param chunks １要素分のチャンク。独立した読点も受け取る。
   * @returns 元のチャンクと読み取れた値を持つ要素。読点なら kind が separator。
   */
  static fromChunks(chunks: readonly PurposeChunk[]): ChunkElement {
    let rankRef: RankReference | null = null;
    let rightType: RightType | null = null;
    let actionType: RightActionType | null = null;
    let scope: PurposeScope | null = null;
    let fraction: ShareFraction | null = null;
    let acquisition: RankAcquisition | null = null;
    let share: PurposeShare | null = null;

    for (let index = 0; index < chunks.length; index++) {
      const chunk = chunks[index];

      switch (chunk.kind) {
        case "rank":
          rankRef = RankReference.fromText(chunk.text);
          break;
        case "right":
          rightType = findRightAtStart(chunk.text);
          break;
        case "shareSymbol": {
          const result = PurposeShare.fromChunks({ chunks, index });
          if (result !== null) {
            const { share: parsedShare, endIndex } = result;
            share = parsedShare;
            rightType ??= RightType.OWNERSHIP;
            index = endIndex;
          }
          break;
        }
        case "action":
          actionType = findActionAtEnd(chunk.text);
          break;
        case "scope":
          scope = PurposeScope.fromChunk(chunk);
          break;
        case "fraction":
          fraction = ShareFraction.fromText(chunk.text);
          break;
        case "separator": {
          if (chunk.text === "（") {
            const result = RankAcquisition.fromChunks({ chunks, index });
            if (result !== null) {
              const { acquisition: parsedAcquisition, endIndex } = result;
              acquisition = parsedAcquisition;
              index = endIndex;
            } else {
              const closeIndex = chunks.findIndex(
                (part, position) => position > index && part.text === "）",
              );
              if (closeIndex !== -1) index = closeIndex;
            }
          }
          break;
        }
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
      chunks.length === 1 &&
        chunks[0].kind === "separator" &&
        chunks[0].text === "、"
        ? "separator"
        : null,
    );
  }
}
