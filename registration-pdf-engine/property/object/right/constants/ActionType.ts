/** 登記の目的に記された行為・処分の類型。原文や主登記・付記登記の区別とは別に保持する。 */
export const ActionType = {
  ESTABLISHMENT: '設定',
  PLEDGE: '質入',
  PRESERVATION: '保存',
  TRANSFER: '移転',
  CHANGE: '変更',
  CORRECTION: '更正',
  CANCELLATION: '抹消',
  HOLDER_CHANGE: '登記名義人変更',
  HOLDER_CORRECTION: '登記名義人更正',
  CANCELLATION_RESTORATION: '抹消回復',
  FINAL_REGISTRATION_OF_PROVISIONAL: '仮登記の本登記',
  ATTACHMENT: '差押',
  PROVISIONAL_ATTACHMENT: '仮差押',
  PROVISIONAL_DISPOSITION: '仮処分',
} as const

export type ActionType = typeof ActionType[keyof typeof ActionType]

const ACTION_TYPES_BY_LENGTH = Object.values(ActionType)
  .sort((a, b) => b.length - a.length)

export function findActionAtEnd(text: string): ActionType | null {
  return ACTION_TYPES_BY_LENGTH.find((action) => text.endsWith(action)) ?? null
}
