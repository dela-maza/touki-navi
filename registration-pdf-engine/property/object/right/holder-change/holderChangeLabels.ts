/** 登記名義人の所在地を表す、登記上の項目名。 */
export const HolderLocationType = {
  ADDRESS: '住所',
  HEAD_OFFICE: '本店',
  PRINCIPAL_OFFICE: '主たる事務所',
} as const

export type HolderLocationType =
  typeof HolderLocationType[keyof typeof HolderLocationType]

/** 登記名義人の名前を表す、登記上の項目名。 */
export const HolderNameType = {
  PERSONAL_NAME: '氏名',
  TRADE_NAME: '商号',
  ORGANIZATION_NAME: '名称',
} as const

export type HolderNameType = typeof HolderNameType[keyof typeof HolderNameType]
