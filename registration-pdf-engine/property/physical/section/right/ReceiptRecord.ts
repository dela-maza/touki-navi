import { removeSpacesAndLineBreaks } from '../../../../../shared/text/removeSpaces'

/** 受付欄の原文と、そこから分けた和暦日付・受付番号の文字列。 */
export type ReceiptRecord = {
  readonly originalText: string
  readonly dateText: string | null
  readonly numberText: string | null
}

/** 受付欄の空白・改行を取り除き、日付と番号の文字列に分ける。日付の正しさはここでは判定しない。 */
export function createReceiptRecord(originalText: string): ReceiptRecord {
  const text = removeSpacesAndLineBreaks(originalText)
  const match = text.match(/^(.+?日)第([０-９]+)号$/)

  return {
    originalText,
    dateText: match?.[1] ?? null,
    numberText: match?.[2] ?? null,
  }
}
