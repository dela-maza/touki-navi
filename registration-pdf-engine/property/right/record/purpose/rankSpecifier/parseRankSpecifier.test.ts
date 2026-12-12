import { describe, expect, it } from 'vitest'
import { Purpose } from '../Purpose'

describe('目的欄の順位指定', () => {
  it.each([
    ['（順位２０番で登記した持分）', null, ['２０'], null],
    ['（順位２０番で登記した持分一部）', null, ['２０'], '一部'],
    ['（順位２０番、２１番、２６番で登記した持分）', null, ['２０', '２１', '２６'], null],
    ['（甲区順位２０番、２１番、２６番で登記した持分）', '甲区', ['２０', '２１', '２６'], null],
    ['乙区順位１２番で登記した持分', '乙区', ['１２'], null],
  ] as const)('%s を構造化する', (originalText, statedSection, rankNumbers, statedScope) => {
    const specifierText = originalText.replace(/^（|）$/g, '')
    const purpose = Purpose.fromText(`奥秀史持分（${specifierText}）移転`)
    expect(purpose.details).toMatchObject({
      target: {
        rankSpecifier: { originalText: specifierText, statedSection, rankNumbers, statedScope },
      },
    })
  })

  it.each([
    '順位２０で登記した持分',
    '順位２０番、で登記した持分',
    '順位２０番で登記した持分全部',
    '（順位２０番で登記した持分',
    '乙区順位12番で登記した持分',
  ])('未対応の書式は採用しない: %s', (text) => {
    expect(Purpose.fromText(`奥秀史持分（${text}）移転`).action).toBeNull()
  })
})
