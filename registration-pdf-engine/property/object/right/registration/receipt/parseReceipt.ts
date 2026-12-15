import { parseJapaneseEraDate } from '../../../../../../shared/date/parseJapaneseEraDate'
import { toHalfWidthDigits } from '../../../../../../shared/text/convertDigits'
import type { ReceiptRecord } from '../../../../physical/section/right/ReceiptRecord'
import type { Receipt } from './Receipt'

/** 受付欄の文字列レコードを検証し、原文表記のまま保持する。 */
export function parseReceipt(record: ReceiptRecord): Receipt | null {
  const { originalText, dateText, numberText } = record
  if (dateText === null || numberText === null) return null

  const dateResult = parseJapaneseEraDate(dateText)
  if (!dateResult.ok) return null

  const number = Number(toHalfWidthDigits(numberText))
  if (!Number.isSafeInteger(number) || number < 1) return null

  return {
    original: originalText,
    date: dateText,
    number: numberText,
  }
}
