import { removeSpacesAndLineBreaks } from "../../../../../../shared/text/removeSpaces";
import { isRightCreation, type RightActionType } from "../../constants/ActionType";
import { RightType } from "../../constants/RightType";
import { Action, ProvisionalRegistration } from "./Action";
import { RightReference } from "./RightReference";

/** 登記の目的欄の原文と、そこから読み取った情報を保持する。 */
export class Purpose {
  readonly rightType: RightType | null;
  readonly actionType: RightActionType | null;

  /** 動作を受ける権利から rightType を取得し、最初の動作と後続の仮登記を保持する。 */
  private constructor(
    readonly originalText: string,
    readonly targetRight: RightReference | null,
    readonly actedOnRight: RightReference | null,
    readonly action: Action | null,
    readonly provisionalRegistration: ProvisionalRegistration | null,
  ) {
    this.rightType = actedOnRight?.rightType ?? null;
    this.actionType = action?.action ?? null;
  }

  /**
   * 権利の指定が２つあれば前を対象、後ろを動作を受ける権利とする。
   * １つだけなら動作を受ける権利とし、権利を読んだ残りから最初の動作と後続の仮登記を読む。
   */
  static fromText(originalText: string): Purpose {
    const firstRight = RightReference.fromText(originalText);
    const secondRight =
      firstRight === null ? null : RightReference.fromText(firstRight.exceptTargetText);

    const targetRight = secondRight === null ? null : firstRight;
    const actedOnRight = secondRight ?? firstRight;
    const actionText =
      actedOnRight?.exceptTargetText ?? removeSpacesAndLineBreaks(originalText);
    const parsedAction = Action.fromText(actionText);
    const afterAction = parsedAction?.remainingText;
    const nextRight = afterAction ? RightReference.fromText(afterAction) : null;

    let provisionalRegistration: ProvisionalRegistration | null = null;
    if (nextRight?.rightType === RightType.PROVISIONAL_REGISTRATION) {
      const nextAction = Action.fromText(nextRight.exceptTargetText);
      provisionalRegistration = new ProvisionalRegistration(nextAction?.action ?? null);
    }

    return new Purpose(
      originalText,
      targetRight,
      actedOnRight,
      parsedAction?.action ?? null,
      provisionalRegistration,
    );
  }

  /** 保存・設定・質入があり、後続の仮登記抹消がなければ true を返す。 */
  isRightCreation(): boolean {
    if (this.actionType === null) return false;

    const actions = [this.actionType];
    const provisionalAction = this.provisionalRegistration?.action;
    if (provisionalAction) actions.push(provisionalAction.action);

    return isRightCreation(actions);
  }
}
