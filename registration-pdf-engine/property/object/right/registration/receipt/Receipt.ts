import type { JapaneseEraDate } from '../../../../../../shared/date/JapaneseEraDate'

/** 権利部の受付年月日・受付番号欄から読み取った情報。 */
export type Receipt = {
  readonly originalText: string
  readonly date: JapaneseEraDate
  readonly numberOriginal: string
  readonly number: number
}
