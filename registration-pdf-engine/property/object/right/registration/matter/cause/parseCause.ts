import { parseJapaneseEraDate } from '../../../../../../../shared/date/parseJapaneseEraDate'
import { removeSpaces } from '../../../../../../../shared/text/removeSpaces'
import { CauseType } from '../../../constants/CauseType'
import type { Cause } from './Cause'

/** 「平成２６年８月２７日住所移転」を、日付と原因に分ける。 */
export function parseCause(originalText: string): Cause | null {
  const text = removeSpaces(originalText).replace(/[↩\r\n]/g, '')
  const match = text.match(/^(.+?日)(.+)$/)
  if (!match) return null

  const originalDate = match[1]
  const dateResult = parseJapaneseEraDate(originalDate)
  if (!dateResult.ok) return null

  const originalCause = match[2]
  const type = Object.values(CauseType).find((known) => known === originalCause) ?? '未実装'

  return { originalText, originalDate, date: dateResult.value, originalCause, type }
}
