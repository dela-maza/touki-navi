import type { JapaneseEraDate } from '../../../../../../../shared/date/JapaneseEraDate'
import {
  extractJapaneseEraDateAtStart,
  parseJapaneseEraDate,
} from '../../../../../../../shared/date/parseJapaneseEraDate'
import { removeSpacesAndLineBreaks } from '../../../../../../../shared/text/removeSpaces'
import { CauseType } from '../../../constants/CauseType'

/** 登記事項の「原因」一項目分を表す。 */
export class Cause {
  /** 原文と解析結果を保持する。先頭の日付を確定できない場合、date は null。 */
  private constructor(
    readonly originalText: string,
    readonly originalDate: string | null,
    readonly date: JapaneseEraDate | null,
    readonly originalCause: string,
    readonly type: CauseType | '未実装',
  ) {}

  /** 原因欄の先頭から和暦日付を読み取る。原因欄が未記載か空欄なら null を返す。 */
  static fromText(originalText: string | null | undefined): Cause | null {
    if (originalText == null) return null

    const text = removeSpacesAndLineBreaks(originalText)
    if (text === '') return null

    const originalDate = extractJapaneseEraDateAtStart(text)
    const originalCause = text.slice(originalDate?.length ?? 0)

    const dateResult = originalDate === null
      ? null
      : parseJapaneseEraDate(originalDate)
    const date = dateResult?.ok ? dateResult.value : null

    const type = Object.values(CauseType)
      .find((known) => known === originalCause) ?? '未実装'

    return new Cause(originalText, originalDate, date, originalCause, type)
  }
}
