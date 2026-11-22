import type { ActionType } from "../../../../constants/ActionType";

/** 登記の目的欄に記載される、登記名義人の表示事項。 */
export const HOLDER_FIELDS = ["表示", "住所", "氏名", "名称"] as const;

/** 登記名義人の表示事項について、目的欄から確定できる情報。 */
export type HolderChangePurpose = {
  readonly originalText: string;
  /** 「３７番登記名義人…」の３７。付記登記自身の番号ではない。 */
  readonly targetRankNumber: string;
  /** 目的欄に現れた項目。具体的な変更内容は事項欄で判断する。 */
  readonly changedFields: readonly (typeof HOLDER_FIELDS)[number][];
  /** 目的欄に現れた変更・更正。changedFields と一対一とは限らない。 */
  readonly actions: readonly (
    | typeof ActionType.CHANGE
    | typeof ActionType.CORRECTION
  )[];
};
