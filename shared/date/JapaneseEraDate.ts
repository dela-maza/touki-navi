/** 明治6年以降の、元号と年月日が確定した日付。原文は表示用に保持する。 */
export type JapaneseEraDate = {
  readonly original: string
  readonly era: '明治' | '大正' | '昭和' | '平成' | '令和'
  readonly eraYear: number
  readonly year: number
  readonly month: number
  readonly day: number
  /** 西暦年月日を YYYYMMDD にした比較用の値。 */
  readonly dateKey: number
}
