import { describe, expect, it } from 'vitest'
import { Purpose } from '../../../../../right/record/purpose/Purpose'

describe('Purpose.fromText の移転解析', () => {
  it('所有権移転では明記されていない範囲を補わない', () => {
    expect(Purpose.fromText('所有権移転').details).toEqual({
      originalText: '所有権移転',
      target: {
        subject: '所有権',
        targets: ['所有者'],
        statedScope: null,
        rankSpecifier: null,
      },
      action: '移転',
    })
  })

  it('所有権一部移転の範囲を保持する', () => {
    expect(Purpose.fromText('所有権一部移転').details).toMatchObject({
      target: { statedScope: '一部' },
    })
  })

  it('持分移転の対象者と順位指定を読む', () => {
    expect(Purpose.fromText('奥秀史、奥珠紀持分一部（順位１１番で登記した持分一部）移転').details).toEqual({
      originalText: '奥秀史、奥珠紀持分一部（順位１１番で登記した持分一部）移転',
      target: {
        subject: '持分',
        targets: ['奥秀史', '奥珠紀'],
        statedScope: '一部',
        rankSpecifier: {
          originalText: '順位１１番で登記した持分一部',
          statedSection: null,
          rankNumbers: ['１１'],
          statedScope: '一部',
        },
      },
      action: '移転',
    })
  })

  it('持分全部移転も同じ型で返す', () => {
    expect(Purpose.fromText('安藤幸男持分全部移転').details).toMatchObject({
      target: { targets: ['安藤幸男'], statedScope: '全部' },
      action: '移転',
    })
  })

  it.each(['所有権保存', '森山幸彦持分仮差押', '奥秀史、、奥珠紀持分全部移転'])(
    '移転以外と不正な対象表記は採用しない: %s',
    (text) => expect(Purpose.fromText(text).action).toBeNull(),
  )
})
