/** 権利の役割による分類。「用益権」には使用収益を目的とする債権も含める。 */
export const RightCategory = {
  OWNERSHIP: '所有権',
  SECURITY: '担保権',
  USE: '用益権',
} as const

export type RightCategory = typeof RightCategory[keyof typeof RightCategory]
