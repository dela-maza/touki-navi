import type { RegisteredShare } from '../../../../../../shared/share/Share'
import type { CorporatePerson, IndividualPerson } from '../Person'

/** 登記名義人は個人・法人の情報に持分を加えたもの。未記載の持分は null。 */
export type IndividualHolder = IndividualPerson & {
  readonly share: RegisteredShare | null
}

export type CorporateHolder = CorporatePerson & {
  readonly share: RegisteredShare | null
  /** 登記事項に記載された取扱店。抽出処理の追加までは未設定。 */
  readonly handlingBranch?: string | null
}

export type RegisteredHolder = IndividualHolder | CorporateHolder
