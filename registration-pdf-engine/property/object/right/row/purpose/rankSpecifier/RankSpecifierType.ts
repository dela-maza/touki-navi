/** 目的欄に明記された、過去の登記への順位指定。実際の登記IDはまだ探さない。 */
export type RankSpecifier = {
  readonly originalText: string
  readonly statedSection: '甲区' | '乙区' | null
  readonly rankNumbers: readonly string[]
  /** 「持分一部」と書かれた場合だけ一部。記載がなければ推定しない。 */
  readonly statedScope: '一部' | null
}
