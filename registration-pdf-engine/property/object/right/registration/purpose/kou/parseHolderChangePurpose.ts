import { ActionType } from "../../../../constants/ActionType";
import type { HolderChangePurpose } from "./HolderChangePurpose";

/** 目的欄から、変更対象の順位番号と「名変」であることだけを取得する。 */
export function parseHolderChangePurpose(
  originalText: string
): HolderChangePurpose | null {
  const match = originalText.match(/^([０-９]+)番(?:所有権)?登記名義人.+$/);
  if (!match) return null;

  // 抹消は別概念。変更・更正はここでは区別せず、名変として分類する。
  if (originalText.includes(ActionType.CANCELLATION)) return null;
  if (!originalText.endsWith(ActionType.CHANGE) &&
      !originalText.endsWith(ActionType.CORRECTION)) return null;

  return { targetRankNumber: match[1], action: ActionType.HOLDER_CHANGE };
}
