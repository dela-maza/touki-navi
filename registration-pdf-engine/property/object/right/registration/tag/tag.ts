import type { RightActionType } from "../../constants/ActionType";
import type { RightType } from "../../constants/RightType";
import type { Purpose } from "../purpose/Purpose";

/** 一行の登記における権利の種類と、その対象を表す。 */
export class RightTypeTag {
  /** 対象の権利名や順位が読み取れない場合は、それぞれ null。 */
  constructor(
    readonly type: RightType,
    readonly targetType: RightType | null,
    readonly targetRightRankText: string | null,
  ) {}
}

/** 一行分の登記を、アクションと権利の種類で分類する。 */
export class Tag {
  /** 判定できたアクションと権利の情報を保持する。 */
  constructor(
    readonly actionType: RightActionType | null,
    readonly right: RightTypeTag | null,
  ) {}

  /** 目的欄の解析結果から一行分のタグを作る。判定できなかった値は null。 */
  static fromPurpose(purpose: Purpose): Tag {
    const { actionType, rightType, targetRight } = purpose;
    const right = rightType === null
      ? null
      : new RightTypeTag(rightType, targetRight?.rightType ?? null, targetRight?.rightRankText ?? null);

    return new Tag(actionType, right);
  }
}
