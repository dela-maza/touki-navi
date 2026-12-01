import type { RankSpecifier } from './RankSpecifierType'

const RANK_SPECIFIER_PATTERN =
  /^(?<section>甲区|乙区)?順位(?<numbers>[０-９]+番(?:、[０-９]+番)*)で登記した持分(?<scope>一部)?$/

/** 「順位２０番、２１番で登記した持分一部」を順位指定の構造へ分ける。 */
export function parseRankSpecifier(originalText: string): RankSpecifier | null {
  // 目的欄から渡されるときは括弧の内側だけだが、括弧付きの原文も受け付ける。
  const text = originalText.startsWith('（') && originalText.endsWith('）')
    ? originalText.slice(1, -1)
    : originalText
  const match = text.match(RANK_SPECIFIER_PATTERN)
  if (!match?.groups) return null

  const { section, numbers, scope } = match.groups
  return {
    originalText,
    statedSection: section === '甲区' || section === '乙区' ? section : null,
    rankNumbers: numbers.split('、').map((number) => number.slice(0, -1)),
    statedScope: scope === '一部' ? '一部' : null,
  }
}
