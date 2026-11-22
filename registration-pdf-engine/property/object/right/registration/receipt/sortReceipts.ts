import type { Receipt } from './Receipt'

/** 受付年月日、同日なら受付番号の順に並べる。元の配列は変更しない。 */
export function sortReceipts(receipts: readonly Receipt[]): Receipt[] {
  return [...receipts].sort(
    (a, b) => a.date.dateKey - b.date.dateKey || a.number - b.number,
  )
}
