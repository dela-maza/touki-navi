/** 登記原因として認識する文字列。扱う実例が増えたときに追加する。 */
export const CauseType = {
  SALE: '売買',
  INHERITANCE: '相続',
  GIFT: '贈与',
  PROPERTY_DIVISION: '財産分与',
  ADDRESS_RELOCATION: '住所移転',
} as const

export type CauseType = typeof CauseType[keyof typeof CauseType]
