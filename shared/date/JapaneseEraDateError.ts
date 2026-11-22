/** 和暦を完全な日付として解析できなかった理由。 */
export type JapaneseEraDateError = {
  readonly kind:
    | 'invalidFormat'
    | 'invalidDate'
    | 'outOfEraRange'
    | 'unsupportedCalendar'
  readonly input: string
}
