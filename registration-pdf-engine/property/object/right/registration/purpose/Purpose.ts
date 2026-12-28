import { removeSpacesAndLineBreaks } from "../../../../../../shared/text/removeSpaces";
import type { RightSection } from "../../../../physical/section/right/RightSection";
import {
  isRightCreation,
  type RightActionType,
} from "../../constants/ActionType";
import type { RightType } from "../../constants/RightType";
import { Action } from "./Action";
import { PurposeReference } from "./PurposeReference";

/** 登記の目的欄の原文と、そこから読み取った情報を保持する。 */
export class Purpose {
  readonly rightType: RightType | null;
  readonly actionType: RightActionType | null;

  /** 動作を受ける権利から rightType を、動作の配列の先頭から actionType を取得する。 */
  private constructor(
    readonly originalText: string,
    readonly targetRight: PurposeReference | null,
    readonly actedOnRight: PurposeReference | null,
    readonly action: Action | null,
  ) {
    this.rightType = actedOnRight?.rightType ?? null;
    this.actionType = action?.actions[0]?.actionType ?? null;
  }

  /**
   * 権利の指定が２つあれば前を対象、後ろを動作を受ける権利とする。
   * １つだけなら動作を受ける権利とし、権利を読んだ残りとその権利を Action に渡す。
   * sectionType は、分数で指定された持分の読み取りを甲区・乙区で切り替えるために受け取る。
   */
  static fromText(
    originalText: string,
    sectionType: RightSection.type,
  ): Purpose {
    // 分数による持分指定を接続するときに区分を使う。
    void sectionType;

    const firstRight = PurposeReference.fromText(originalText);
    const secondRight =
      firstRight === null
        ? null
        : PurposeReference.fromText(firstRight.exceptTargetText);

    const targetRight = secondRight === null ? null : firstRight;
    const actedOnRight = secondRight ?? firstRight;
    const actionText =
      actedOnRight?.exceptTargetText ?? removeSpacesAndLineBreaks(originalText);
    const action = Action.fromText(actionText, actedOnRight);

    return new Purpose(originalText, targetRight, actedOnRight, action);
  }

  /** 目的欄の原文を渡し、権利を創設する登記かを判定する。 */
  isRightCreation(): boolean {
    return isRightCreation(this.originalText);
  }
}
