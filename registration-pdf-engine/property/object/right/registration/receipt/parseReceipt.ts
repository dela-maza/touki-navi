import { parseJapaneseEraDate } from '../../../../../../shared/date/parseJapaneseEraDate'
import { toHalfWidthDigits } from '../../../../../../shared/text/convertDigits'
import { removeSpaces } from '../../../../../../shared/text/removeSpaces'
import type { Receipt } from './Receipt'

/** 例：「平成５年１２月１４日↩第２４６０５号」を受付日と受付番号に分ける。 */
export function parseReceipt(originalText: string): Receipt | null {
  const text = removeSpaces(originalText).replace(/[↩\r\n]/g, '')
  const match = text.match(/^(.+?日)第([０-９]+)号$/)
  if (!match) return null

  const dateResult = parseJapaneseEraDate(match[1])
  if (!dateResult.ok) return null

  const numberOriginal = match[2]
  const number = Number(toHalfWidthDigits(numberOriginal))
  if (!Number.isSafeInteger(number) || number < 1) return null

  return {
    originalText,
    date: dateResult.value,
    numberOriginal,
    number,
  }
}
