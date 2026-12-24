import { RightActionType } from "../../constants/ActionType";
import { HOLDER_CHANGE_PATTERN } from "../../registration/purpose/constants";

/** 目的欄から、対象順位番号と名義人の変更・更正の別を取得する。 */
export function parseHolderChangePurpose(
  originalText: string
): {
  originalText: string;
  action: typeof RightActionType.CHANGE | typeof RightActionType.CORRECTION;
  targetRankNumber: string;
} | null {
  const match = originalText.match(HOLDER_CHANGE_PATTERN);
  if (!match) return null;

  // 抹消は別概念。末尾の動作から変更と更正を区別する。
  if (originalText.includes(RightActionType.CANCELLATION)) return null;
  const action = originalText.endsWith(RightActionType.CORRECTION)
    ? RightActionType.CORRECTION
    : originalText.endsWith(RightActionType.CHANGE)
      ? RightActionType.CHANGE
      : null;
  if (action === null) return null;

  return { originalText, targetRankNumber: match[1], action };
}
