import type { RankSpecifier } from '../../../../../right/record/purpose/rankSpecifier/RankSpecifierType'

/** 移転の目的欄に書かれた対象。人物や持分の実体はまだ特定しない。 */
export type TransferTarget = {
  readonly subject: '所有権' | '持分'
  readonly targets: readonly string[]
  readonly statedScope: '全部' | '一部' | null
  readonly rankSpecifier: RankSpecifier | null
}
