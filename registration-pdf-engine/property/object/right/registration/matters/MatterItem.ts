import { extractLabeledItems } from '../../../../section/right/extractLabeledItems'

/** 権利者その他の事項欄から切り出した一項目。値の意味付けは後で行う。 */
export type MatterItem<TObject extends object = object> = {
  readonly label: string
  readonly value: string
  readonly object: TObject | null
}

/** 認識できた項目と、どの項目にも割り当てられなかった原文。 */
export type MatterItemExtraction = {
  readonly items: readonly MatterItem[]
  readonly remainingText: string
}

/** 項目名と値を抽出し、意味付け前の MatterItem を生成する。 */
export function createMatterItems(text: string): MatterItemExtraction {
  const extraction = extractLabeledItems(text)

  return {
    items: extraction.items.map(({ label, value }) => ({
      label,
      value,
      object: null,
    })),
    remainingText: extraction.remainingText,
  }
}
