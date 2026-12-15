import { ActionType } from "../../constants/ActionType";
import { RightType } from "../../constants/RightType";
import { ActionScope } from "./ActionScope";
import { RankSpecifiedTarget } from "./RankSpecifiedTarget";

export class Scope {
  /** 取得順位で指定された対象と、その対象に対する移転範囲を保持する。 */
  private constructor(
    readonly target: RankSpecifiedTarget | null,
    readonly actionScope: "全部" | "一部",
  ) {}

  /** 整形済みの目的欄から所有権の移転範囲を読む。範囲を確定できなければ null を返す。 */
  static fromText(
    text: string,
    action: ActionType | null,
    rightType: RightType | null,
  ): Scope | null {
    if (rightType !== RightType.OWNERSHIP) return null;
    if (action !== ActionType.TRANSFER || !text.endsWith(action)) return null;

    const target = RankSpecifiedTarget.fromText(text);
    const actionScope =
      target?.actionScope ??
      ActionScope.fromText(text, action, rightType)?.value;

    if (actionScope === undefined) return null;

    return new Scope(target, actionScope);
  }
}
