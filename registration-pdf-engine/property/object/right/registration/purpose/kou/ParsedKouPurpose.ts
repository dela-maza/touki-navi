import type { ActionType } from '../../../../constants/ActionType'

/** 甲区の登記の目的を、権利別の解釈に進む前に分解した中間データ。 */
export type ParsedKouPurpose = {
  readonly originalText: string
  readonly subject: '所有権' | '持分'
  /** 目的に書かれた対象者。具体的な人を指すとは限らない。 */
  readonly targets: readonly string[]
  /** 原文に「全部」「一部」がなければ null。対象範囲を推定しない。 */
  readonly statedScope: '全部' | '一部' | null
  /** 括弧内の持分取得元指定。ここではまだ解析しない。 */
  readonly sourceShareText: string | null
  readonly action: ActionType
}
