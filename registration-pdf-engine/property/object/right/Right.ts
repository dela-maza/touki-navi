import type { RightType } from '../constants/RightType'
import { rightClassifications } from '../constants/RightClassification'
import type { RightLegalNature } from '../constants/RightLegalNature'
import type { RightCategory } from '../constants/RightCategory'

/** 登記された権利の種類ごとの情報を表す基底クラス。 */
export abstract class Right {
  abstract readonly kind: RightType

  /** 権利の種類から、物権・債権の別を返す。登記の効力や承諾の要否は判定しない。 */
  get legalNature(): RightLegalNature {
    return rightClassifications[this.kind].legalNature
  }

  /** 権利の種類から、所有権・担保権・用益権の別を返す。用益権には賃借権などの債権も含む。 */
  get category(): RightCategory {
    return rightClassifications[this.kind].category
  }
}
