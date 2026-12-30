import { RightActionType } from "../../constants/ActionType";
import { RightType } from "../../constants/RightType";
import type { PurposeReference } from "./PurposeReference";

// 「抹消回復」を先に見て、「抹消」だけで読み終えないようにする。
const ACTIONS_BY_LENGTH = Object.values(RightActionType).sort(
  (a, b) => b.length - a.length,
);

/** 目的欄に記載された権利と動作の組。仮登記で文が終わる場合は動作が null。 */
type RightAction = {
  readonly rightType: RightType | null;
  readonly actionType: RightActionType | null;
};

/** 目的欄に現れた順の権利と動作を表す。 */
export class Action {
  /** 権利と動作の組を記載順に保持する。 */
  private constructor(readonly actions: readonly RightAction[]) {}

  /** 最初の動作と後続の仮登記を読む。最初の動作が読めなければ null。 */
  static fromText(
    text: string,
    actedOnRight: PurposeReference | null,
  ): Action | null {
    const first = Action.readActionAtStart(text);
    if (first === null) return null;

    const actions: RightAction[] = [
      {
        rightType: actedOnRight?.rightType ?? null,
        actionType: first.actionType,
      },
    ];

    const provisional = RightType.PROVISIONAL_REGISTRATION;
    if (first.remainingText.startsWith(provisional)) {
      const tail = first.remainingText.slice(provisional.length);
      const next = Action.readActionAtStart(tail);
      actions.push({
        rightType: provisional,
        actionType: next?.actionType ?? null,
      });
    }

    return new Action(actions);
  }

  /** 先頭の「全部」「一部」を読み飛ばし、動作と残りを返す。動作がなければ null。 */
  private static readActionAtStart(
    text: string,
  ): { actionType: RightActionType; remainingText: string } | null {
    const actionText = text.replace(/^(?:全部|一部)/u, "");
    const actionType = ACTIONS_BY_LENGTH.find((type) => actionText.startsWith(type));
    if (actionType === undefined) return null;

    return {
      actionType,
      remainingText: actionText.slice(actionType.length),
    };
  }
}
