import { RightActionType } from "../../constants/ActionType";
import { RightType } from "../../constants/RightType";
import type { PurposeReference } from "./PurposeReference";
import { readScopeAtStart, type Scope } from "./Scope";

// 「抹消回復」を先に見て、「抹消」だけで読み終えないようにする。
const ACTIONS_BY_LENGTH = Object.values(RightActionType).sort(
  (a, b) => b.length - a.length,
);

/** 目的欄に記載された権利と動作の組。仮登記で文が終わる場合は動作が null。 */
type RightAction = {
  readonly rightType: RightType | null;
  readonly actionType: RightActionType | null;
};

/** 最初の動作の範囲と、目的欄に現れた順の動作を表す。 */
export class Action {
  /** 最初の動作の範囲と、権利・動作の組を記載順に保持する。 */
  private constructor(
    readonly scope: Scope,
    readonly actions: readonly RightAction[],
  ) {}

  /** 最初の動作と後続の仮登記を読む。最初の動作が読めなければ null。 */
  static fromText(
    text: string,
    actedOnRight: PurposeReference | null,
  ): Action | null {
    // 「全部」または「一部」の範囲表記を先頭から読み、残りを actedOnRight に渡す。
    const explicitScope = readScopeAtStart(text);
    // 「一部移転」などの動作が actedOnRight に指定されている場合は、範囲表記を無視する。
    const first = Action.readActionAtStart(
      explicitScope?.remainingText ?? text,
    );
    if (first === null) return null;

    const isPartialTransfer =
      first.actionType === RightActionType.TRANSFER &&
      (actedOnRight?.share?.rankRefs.length ?? 0) > 0;
    const scope = isPartialTransfer ? "一部" : (explicitScope?.scope ?? "全部");

    const actions: RightAction[] = [
      {
        rightType: actedOnRight?.rightType ?? null,
        actionType: first.actionType,
      },
    ];

    const provisional = RightType.PROVISIONAL_REGISTRATION;
    if (first.remainingText.startsWith(provisional)) {
      const tail = first.remainingText.slice(provisional.length);
      const nextScope = readScopeAtStart(tail);
      const next = Action.readActionAtStart(nextScope?.remainingText ?? tail);
      actions.push({
        rightType: provisional,
        actionType: next?.actionType ?? null,
      });
    }

    return new Action(scope, actions);
  }

  /** 先頭の動作を読み、残りを返す。動作が見つからなければ null。 */
  private static readActionAtStart(
    text: string,
  ): { actionType: RightActionType; remainingText: string } | null {
    const actionType = ACTIONS_BY_LENGTH.find((type) => text.startsWith(type));
    if (actionType === undefined) return null;

    return {
      actionType,
      remainingText: text.slice(actionType.length),
    };
  }
}
