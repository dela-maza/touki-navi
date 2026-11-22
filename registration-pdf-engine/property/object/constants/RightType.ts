/** 登記の対象となる権利の種類。根抵当権は解析上、抵当権と区別する。 */
export const RightType = {
  OWNERSHIP: '所有権',
  SUPERFICIES: '地上権',
  EMPHYTEUSIS: '永小作権',
  EASEMENT: '地役権',
  PRIORITY_LIEN: '先取特権',
  PLEDGE: '質権',
  MORTGAGE: '抵当権',
  REVOLVING_MORTGAGE: '根抵当権',
  LEASE: '賃借権',
  SPOUSAL_RESIDENCE: '配偶者居住権',
  QUARRYING: '採石権',
} as const

export type RightType = typeof RightType[keyof typeof RightType]
