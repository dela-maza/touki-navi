import type { JapaneseEraDate } from './JapaneseEraDate'

/** a が先なら -1、同日なら 0、後なら 1 を返す。 */
export function compareJapaneseEraDates(
  a: JapaneseEraDate,
  b: JapaneseEraDate,
): -1 | 0 | 1 {
  if (a.dateKey < b.dateKey) return -1
  if (a.dateKey > b.dateKey) return 1
  return 0
}
