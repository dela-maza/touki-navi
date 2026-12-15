import { ActionType } from "../../constants/ActionType";
import { RightType } from "../../constants/RightType";

/**
 * 登記の動作が対象に及ぶ範囲を表す。
 * 現時点では所有権の移転だけを対象とする。
 */
export class ActionScope {
  /** 目的欄から読み取った範囲と、明記された名義人を保持する。 */
  private constructor(
    readonly value: "全部" | "一部",
    readonly holderNames: readonly string[] = [],
  ) {}

  /**
   * 目的欄と判定済みの動作・権利の種類を受け取り、移転範囲を読み取る。
   * 所有権の移転以外や未対応の書式では null を返す。
   */
  static fromText(
    text: string,
    action: ActionType | null,
    rightType: RightType | null,
  ): ActionScope | null {
    if (rightType !== RightType.OWNERSHIP) return null;
    if (action !== ActionType.TRANSFER || !text.endsWith(action)) return null;

    // 末尾の動作語を除いた文字列を解析する。 所有権移転　→ 所有権
    const textBeforeAction = text.slice(0, -action.length);
    return (
      ActionScope.parseOwnershipTransfer(textBeforeAction) ??
      ActionScope.parseSingleHolderShare(textBeforeAction)
    );
  }

  /** 所有権そのものの移転範囲を返す。対応する書式に一致しなければ null を返す。 */
  private static parseOwnershipTransfer(
    textBeforeAction: string,
  ): ActionScope | null {
    // 所有権の移転では、末尾の動作語を除いた文字列が「所有権」または「所有権一部」のいずれかである。
    if (textBeforeAction === RightType.OWNERSHIP)
      return new ActionScope("全部");
    if (textBeforeAction === `${RightType.OWNERSHIP}一部`)
      return new ActionScope("一部");

    return null;
  }

  /** 一人の共有者名義人と明記された全部・一部を読む。該当する書式がなければ null を返す。 */
  private static parseSingleHolderShare(
    textBeforeAction: string,
  ): ActionScope | null {
    const match = textBeforeAction.match(
      /^(?<holder>[^、，（）]+?)持分(?<scope>全部|一部)$/,
    );
    const { holder, scope } = match?.groups ?? {};
    if (!holder || (scope !== "全部" && scope !== "一部")) return null;
    if (holder.includes("及び") || holder.includes("共有者全員")) return null;

    return new ActionScope(scope, [holder]);
  }
}
