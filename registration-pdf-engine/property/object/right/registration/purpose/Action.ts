import { RightActionType } from "../../constants/ActionType";
import { RightType } from "../../constants/RightType";
import { readScopeAtStart, type Scope } from "./Scope";

// 「抹消回復」を先に見て、「抹消」だけで読み終えないようにする。
const ACTIONS_BY_LENGTH = Object.values(RightActionType).sort(
  (a, b) => b.length - a.length,
);

/** 権利に対する動作と、その範囲を表す。 */
export class Action {
  /** 動作と、その動作が及ぶ範囲を保持する。 */
  constructor(
    readonly scope: Scope,
    readonly action: RightActionType,
  ) {}

  /** 先頭から範囲と動作を１組読み、残りを返す。動作が読めなければ null。 */
  static fromText(
    text: string,
  ): { action: Action; remainingText: string } | null {
    const scopeMatch = readScopeAtStart(text);
    const textBeforeAction = scopeMatch?.remainingText ?? text;

    const actionType = ACTIONS_BY_LENGTH.find((type) =>
      textBeforeAction.startsWith(type),
    );
    if (actionType === undefined) return null;

    const scope = scopeMatch?.scope ?? "全部";
    const remainingText = textBeforeAction.slice(actionType.length);
    const action = new Action(scope, actionType);
    return { action, remainingText };
  }
}

/** 仮登記と、仮登記自体に対する動作を表す。 */
export class ProvisionalRegistration {
  readonly rightType = RightType.PROVISIONAL_REGISTRATION;

  /** 仮登記に続く動作を保持する。仮登記で終わる場合は null。 */
  constructor(readonly action: Action | null) {}
}
