import { describe, expect, it } from 'vitest'
import { parseRankSpecifier } from './parseRankSpecifier'

describe('parseRankSpecifier', () => {
  it.each([
    ['（順位２０番で登記した持分）', null, ['２０'], null],
    ['（順位２０番で登記した持分一部）', null, ['２０'], '一部'],
    ['（順位２０番、２１番、２６番で登記した持分）', null, ['２０', '２１', '２６'], null],
    ['（甲区順位２０番、２１番、２６番で登記した持分）', '甲区', ['２０', '２１', '２６'], null],
    ['乙区順位１２番で登記した持分', '乙区', ['１２'], null],
  ] as const)('%s を構造化する', (originalText, statedSection, rankNumbers, statedScope) => {
    expect(parseRankSpecifier(originalText)).toEqual({
      originalText,
      statedSection,
      rankNumbers,
      statedScope,
    })
  })

  it.each([
    '順位２０で登記した持分',
    '順位２０番、で登記した持分',
    '順位２０番で登記した持分全部',
    '（順位２０番で登記した持分',
    '乙区順位12番で登記した持分',
  ])('未対応の書式は採用しない: %s', (text) => {
    expect(parseRankSpecifier(text)).toBeNull()
  })
})
