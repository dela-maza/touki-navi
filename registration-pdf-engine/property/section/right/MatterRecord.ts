import { extractLabeledItems } from './extractLabeledItems'

/** 事項欄の原文、項目から値を引くレコード、未分類の原文。 */
export type MatterRecord = {
  readonly originalText: string
  readonly records: Readonly<Record<string, string | undefined>>
  readonly remainingText: string
}

/** 事項欄を項目名と値に分ける。権利や人物の意味付けはしない。 */
export function createMatterRecord(originalText: string): MatterRecord {
  const extracted = extractLabeledItems(originalText)

  return {
    originalText,
    records: Object.fromEntries(extracted.items.map(({ label, value }) => [label, value])),
    remainingText: extracted.remainingText,
  }
}
