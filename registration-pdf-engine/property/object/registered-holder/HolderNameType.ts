/** 登記名義人の名前を表す、登記上の項目名。 */
export const HolderNameType = {
  PERSONAL_NAME: '氏名',
  TRADE_NAME: '商号',
  ORGANIZATION_NAME: '名称',
} as const

export type HolderNameType = typeof HolderNameType[keyof typeof HolderNameType]
