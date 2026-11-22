import { describe, expect, it } from 'vitest'
import { parseKouPurpose } from './parseKouPurpose'

describe('parseKouPurpose', () => {
  it('所有権移転の原文にない範囲を補わない', () => {
    expect(parseKouPurpose('所有権移転')).toEqual({
      originalText: '所有権移転',
      subject: '所有権',
      targets: ['所有者'],
      statedScope: null,
      sourceShareText: null,
      action: '移転',
    })
  })

  it('所有権一部移転の明記された範囲を保持する', () => {
    expect(parseKouPurpose('所有権一部移転')).toMatchObject({
      subject: '所有権',
      statedScope: '一部',
      action: '移転',
    })
  })

  it('持分移転の対象者を分割し、取得元の原文を残す', () => {
    expect(
      parseKouPurpose('奥秀史、奥珠紀持分一部（順位１１番で登記した持分一部）移転'),
    ).toEqual({
      originalText: '奥秀史、奥珠紀持分一部（順位１１番で登記した持分一部）移転',
      subject: '持分',
      targets: ['奥秀史', '奥珠紀'],
      statedScope: '一部',
      sourceShareText: '順位１１番で登記した持分一部',
      action: '移転',
    })
  })

  it('持分全部移転も同じ型で返す', () => {
    expect(parseKouPurpose('安藤幸男持分全部移転')).toMatchObject({
      targets: ['安藤幸男'],
      statedScope: '全部',
      action: '移転',
    })
  })

  it.each([
    ['森山幸彦持分差押', '差押'],
    ['森山幸彦持分仮差押', '仮差押'],
    ['森山幸彦持分仮処分', '仮処分'],
  ])('%s を範囲未記載の処分制限として切り出す', (text, action) => {
    expect(parseKouPurpose(text)).toEqual({
      originalText: text,
      subject: '持分',
      targets: ['森山幸彦'],
      statedScope: null,
      sourceShareText: null,
      action,
    })
  })

  it.each(['所有権保存', '共有者全員持分全部移転'])(
    '%s も中間層では書式どおりに読む',
    (text) => {
      expect(parseKouPurpose(text)).not.toBeNull()
    },
  )

  it.each([
    '森山幸彦持分謎の処分',
    '奥秀史、、奥珠紀持分全部移転',
    '所有権',
    '所有権一部',
  ])('未対応・不正な目的「%s」は解析しない', (text) => {
    expect(parseKouPurpose(text)).toBeNull()
  })
})
