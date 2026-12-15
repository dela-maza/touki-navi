import { toHalfWidthDigits } from '../../../../../shared/text/convertDigits'
import { removeSpaces } from '../../../../../shared/text/removeSpaces'
import type { MatterRecord } from '../../../physical/section/right/MatterRecord'

/** 事項欄に記載された12桁の会社法人等番号を取得する。記載がなければ null。 */
export function pickCompanyCorporateNumber(
  matter: MatterRecord,
  halfWidth = false,
): string | null {
  const originalText = matter.records['会社法人等番号']
  if (originalText === undefined) return null

  return parseCompanyCorporateNumber(originalText, halfWidth)
}

/** 全角の区切りと折り返しを除き、12桁の会社法人等番号として読む。 */
export function parseCompanyCorporateNumber(
  originalText: string,
  halfWidth = false,
): string | null {
  const numberText = removeSpaces(originalText).replace(/[－↩\r\n]/g, '')
  if (!/^[０-９]{12}$/.test(numberText)) return null

  return halfWidth ? toHalfWidthDigits(numberText) : numberText
}
