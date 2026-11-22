import { RightType } from './RightType'
import { RightLegalNature } from './RightLegalNature'
import { RightCategory } from './RightCategory'

export type RightClassification = {
  readonly legalNature: RightLegalNature
  readonly category: RightCategory
}

/** 権利の種類に固有の分類。承諾の要否など、登記ごとに変わる判断は含めない。 */
export const rightClassifications = {
  [RightType.OWNERSHIP]: {
    legalNature: RightLegalNature.REAL_RIGHT,
    category: RightCategory.OWNERSHIP,
  },
  [RightType.SUPERFICIES]: {
    legalNature: RightLegalNature.REAL_RIGHT,
    category: RightCategory.USE,
  },
  [RightType.EMPHYTEUSIS]: {
    legalNature: RightLegalNature.REAL_RIGHT,
    category: RightCategory.USE,
  },
  [RightType.EASEMENT]: {
    legalNature: RightLegalNature.REAL_RIGHT,
    category: RightCategory.USE,
  },
  [RightType.PRIORITY_LIEN]: {
    legalNature: RightLegalNature.REAL_RIGHT,
    category: RightCategory.SECURITY,
  },
  [RightType.PLEDGE]: {
    legalNature: RightLegalNature.REAL_RIGHT,
    category: RightCategory.SECURITY,
  },
  [RightType.MORTGAGE]: {
    legalNature: RightLegalNature.REAL_RIGHT,
    category: RightCategory.SECURITY,
  },
  [RightType.REVOLVING_MORTGAGE]: {
    legalNature: RightLegalNature.REAL_RIGHT,
    category: RightCategory.SECURITY,
  },
  [RightType.LEASE]: {
    legalNature: RightLegalNature.CLAIM,
    category: RightCategory.USE,
  },
  [RightType.SPOUSAL_RESIDENCE]: {
    legalNature: RightLegalNature.CLAIM,
    category: RightCategory.USE,
  },
  [RightType.QUARRYING]: {
    legalNature: RightLegalNature.REAL_RIGHT,
    category: RightCategory.USE,
  },
} as const satisfies Record<RightType, RightClassification>
