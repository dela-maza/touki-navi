import {
  ActionType,
  findActionAtEnd,
} from "../../constants/ActionType";
import {
  RightType,
  findRightAtEnd,
} from "../../constants/RightType";
import { SectionType } from "../../../../physical/section/SectionType";
import type { RightSection } from "../../../../physical/section/right/RightSection";
import type { Rank } from "../rank/Rank";
import { Scope } from "./Scope";

/** 登記の目的欄の原文を保持する。 */
export class Purpose {
  /** 原文と読み取り結果を保持する。移転範囲を判定できなければ scope は null。 */
  private constructor(
    readonly originalText: string,
    readonly rightType: RightType | null = null,
    readonly action: ActionType | null = null,
    readonly scope: Scope | null = null,
  ) {}

  /** 原文を保持し、目的欄の文字列・甲区と乙区の別・順位から動作、権利の種類、所有権の移転範囲を読み取る。 */
  static fromText(
    originalText: string,
    sectionType: RightSection["sectionType"],
    rank: Rank,
  ): Purpose {
    const text = originalText.replace(/[\s↩]/g, "");
    const action = Purpose.getActionType(text);
    const rightType = Purpose.getRightType(text, action, sectionType, rank);
    const scope = Scope.fromText(text, action, rightType);

    return new Purpose(originalText, rightType, action, scope);
  }

  /** 末尾の動作語を返す。一致がない場合や、その手前にも動作語がある場合は null を返す。 */
  private static getActionType(text: string): ActionType | null {
    // 所有権移転　→　所有移転
    const action = findActionAtEnd(text);
    if (action === null) return null;

    const textBeforeAction = text.slice(0, -action.length);
    const hasAnotherAction = Object.values(ActionType).some((candidate) =>
      textBeforeAction.includes(candidate),
    );

    return hasAnotherAction ? null : action;
  }

  /** 動作語の直前の権利名を返す。甲区の主登記で動作が移転なら所有権を補い、判定できなければ null を返す。 */
  private static getRightType(
    text: string,
    action: ActionType | null,
    sectionType: RightSection["sectionType"],
    rank: Rank,
  ): RightType | null {
    if (action === null) return null;

    // slice の第2引数は切り出しの終了位置（その位置の文字は含まない）。
    // 負の値は末尾から数える。たとえば「設定」の長さは2なので、
    // slice(0, -2) は先頭から末尾の「設定」の直前までを取り出す。
    const textBeforeAction = text.slice(0, -action.length);
    const rightType = findRightAtEnd(textBeforeAction);
    if (rightType !== null) return rightType;

    // 所有権は、甲区・主登記・移転の場合とみなす。
    if (
      sectionType === SectionType.KOU_RIGHT &&
      rank.isMain &&
      action === ActionType.TRANSFER
    ) {
      return RightType.OWNERSHIP;
    }

    return null;
  }

  /**
   * 目的物の指定から末尾の権利名を除き、順位指定の文字列を返す。
   * 権利名か順位指定が欠けている場合は null を返す。
   *
   * - 「１番地上権」 → 「１番」
   * - 「１番付記２号地上権」 → 「１番付記２号」
   * - 「地上権」 → null（参照先の地上権が順位番号で特定されていない）
   */
  private static getTargetRankText(targetText: string): string | null {
    const rightType = findRightAtEnd(targetText);
    if (rightType === null) return null;

    const rankText = targetText.slice(0, -rightType.length);
    return rankText === "" ? null : rankText;
  }
}
