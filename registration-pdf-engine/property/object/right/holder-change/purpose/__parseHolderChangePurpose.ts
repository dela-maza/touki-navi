import { ActionType } from "../../constants/ActionType";
import type { PurposeDetails } from "../../../../right/record/purpose/Purpose";

/** 目的欄から、対象順位番号と名義人の変更・更正の別を取得する。 */
export function parseHolderChangePurpose(
  originalText: string
): Extract<PurposeDetails, { targetRankNumber: string }> | null {
  const match = originalText.match(/^([０-９]+)番(?:所有権)?登記名義人.+$/);
  if (!match) return null;

  // 抹消は別概念。末尾の動作から変更と更正を区別する。
  if (originalText.includes(ActionType.CANCELLATION)) return null;
  const action = originalText.endsWith(ActionType.CORRECTION)
    ? ActionType.HOLDER_CORRECTION
    : originalText.endsWith(ActionType.CHANGE)
      ? ActionType.HOLDER_CHANGE
      : null;
  if (action === null) return null;

  return { originalText, targetRankNumber: match[1], action };
}
