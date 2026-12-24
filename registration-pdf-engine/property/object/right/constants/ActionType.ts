/** 権利に対する動作。 */
export const RightActionType = {
  PRESERVATION: "保存",
  ESTABLISHMENT: "設定",
  PLEDGE: "質入",
  TRANSFER: "移転",
  CHANGE: "変更",
  CORRECTION: "更正",
  CANCELLATION: "抹消",
  CANCELLATION_RESTORATION: "抹消回復",
} as const;

export type RightActionType =
  (typeof RightActionType)[keyof typeof RightActionType];

/** 保存・設定・質入のいずれかがあり、抹消がなければ true を返す。 */
export function isRightCreation(actions: readonly RightActionType[]): boolean {
  if (actions.includes(RightActionType.CANCELLATION)) return false;

  return actions.some(
    (action) =>
      action === RightActionType.PRESERVATION ||
      action === RightActionType.ESTABLISHMENT ||
      action === RightActionType.PLEDGE,
  );
}

/** 名義人の表示事項、処分制限、仮登記などの登記の区分。 */
export const RegistrationKind = {
  HOLDER_DETAILS_CHANGE: "名義人表示事項の変更・更正",
  ATTACHMENT: "差押",
  PROVISIONAL_ATTACHMENT: "仮差押",
  PROVISIONAL_DISPOSITION: "仮処分",
  PROVISIONAL: "仮登記",
  FINAL_REGISTRATION_OF_PROVISIONAL: "仮登記に基づく本登記",
} as const;

export type RegistrationKind =
  (typeof RegistrationKind)[keyof typeof RegistrationKind];
