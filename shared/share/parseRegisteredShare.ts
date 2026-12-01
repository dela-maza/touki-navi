import { toHalfWidthDigits } from '../text/convertDigits'
import { removeSpaces } from '../text/removeSpaces'
import type { RegisteredShare } from './Share'

/** 登記簿に記載された持分を解析する。原文は変更せず保持する。 */
export function parseRegisteredShare(originalText: string): RegisteredShare | null {
  const text = removeSpaces(originalText).replace(/[↩\r\n]/g, '')
  const match = text.match(/^(?:持分)?(?<denominator>[０-９]+)分の(?<numerator>[０-９]+)$/)
  if (!match?.groups) return null

  const denominator = Number(toHalfWidthDigits(match.groups.denominator))
  const numerator = Number(toHalfWidthDigits(match.groups.numerator))
  if (!Number.isSafeInteger(denominator) || denominator <= 0 ||
      !Number.isSafeInteger(numerator) || numerator < 0) return null

  return { originalText, value: { numerator, denominator } }
}
