import type { JapaneseEraDate } from '../../../../../../../shared/date/JapaneseEraDate'
import type { CauseType } from '../../../constants/CauseType'

/** 権利部の「原因」項目。未対応の原因でも原文を保持する。 */
export type Cause = {
  readonly originalText: string
  readonly originalDate: string
  readonly date: JapaneseEraDate
  readonly originalCause: string
  readonly type: CauseType | '未実装'
}
