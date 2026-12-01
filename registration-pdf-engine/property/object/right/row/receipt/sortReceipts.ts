import { parseJapaneseEraDate } from '../../../../../../shared/date/parseJapaneseEraDate'
import { toHalfWidthDigits } from '../../../../../../shared/text/convertDigits'
import type { Receipt } from './Receipt'

/** 受付日を先に、同日なら受付番号を数値で比較する。 */
export function compareReceipts(a: Receipt, b: Receipt): number {
  const aDate = parseJapaneseEraDate(a.date)
  const bDate = parseJapaneseEraDate(b.date)
  if (!aDate.ok || !bDate.ok) throw new Error('受付日を比較できません。')

  const dateDifference = aDate.value.dateKey - bDate.value.dateKey
  if (dateDifference !== 0) return dateDifference

  return Number(toHalfWidthDigits(a.number)) - Number(toHalfWidthDigits(b.number))
}

/** 受付年月日、同日なら受付番号の順に並べる。元の配列は変更しない。 */
export function sortReceipts(receipts: readonly Receipt[]): Receipt[] {
  return [...receipts].sort(compareReceipts)
}
