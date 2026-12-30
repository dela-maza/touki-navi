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

const ACTIONS_BY_LENGTH = Object.values(RightActionType).sort(
  (a, b) => b.length - a.length,
);

const ACTION_SPLIT_PATTERN = new RegExp(
  "(" + ACTIONS_BY_LENGTH.join("|") + ")",
  "u",
);

/** 動作名で文字列を分割し、区切りに使った動作名も配列に残す。 */
export function splitByActionType(text: string): string[] {
  return text.split(ACTION_SPLIT_PATTERN);
}

/** 末尾に一致する最も長い動作名を返す。一致がなければ null。 */
export function findActionAtEnd(text: string): RightActionType | null {
  return ACTIONS_BY_LENGTH.find((action) => text.endsWith(action)) ?? null;
}

/** 権利の創設として扱う動作。 */
export const CreateRightType = [
  RightActionType.ESTABLISHMENT,
  RightActionType.PRESERVATION,
  RightActionType.PLEDGE,
] as const;

/** 目的欄に抹消があれば false。設定・保存・質入のいずれかがあれば true を返す。 */
export function isRightCreation(text: string): boolean {
  if (text.includes(RightActionType.CANCELLATION)) return false;

  return CreateRightType.some((type) => text.includes(type));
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
