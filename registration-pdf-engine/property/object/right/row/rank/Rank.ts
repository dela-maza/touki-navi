import type { RankType } from './RankType'

/** 順位番号欄を階層ごとに分けた一要素。 */
export type RankItem = {
  readonly type: RankType
  readonly value: string
}

/** 一つの順位番号欄。原文と階層ごとの番号を保持する。 */
export type Rank = {
  readonly originalText: string
  readonly items: readonly RankItem[]
}
