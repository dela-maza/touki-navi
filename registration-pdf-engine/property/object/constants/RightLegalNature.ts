/** 権利の法的性質。 */
export const RightLegalNature = {
  REAL_RIGHT: '物権',
  CLAIM: '債権',
} as const

export type RightLegalNature =
  typeof RightLegalNature[keyof typeof RightLegalNature]
