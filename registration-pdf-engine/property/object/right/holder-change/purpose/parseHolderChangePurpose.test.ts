import { describe, expect, it } from 'vitest'
import { parseHolderChangePurpose } from './parseHolderChangePurpose'

describe('parseHolderChangePurpose', () => {
  it('表示変更から対象番号と名変だけを取得する', () => {
    expect(parseHolderChangePurpose('３７番登記名義人表示変更')).toEqual({
      originalText: '３７番登記名義人表示変更',
      targetRankNumber: '３７',
      action: '登記名義人変更',
    })
  })

  it('住所変更を名義人変更として返す', () => {
    const text = '１番登記名義人住所変更'
    expect(parseHolderChangePurpose(text)).toEqual({
      originalText: text,
      targetRankNumber: '１',
      action: '登記名義人変更',
    })
  })

  it.each([
    '２番所有権登記名義人氏名更正',
    '２番登記名義人住所変更、氏名更正',
  ])('末尾が更正なら名義人更正として返す: %s', (text) => {
    expect(parseHolderChangePurpose(text)).toEqual({
      originalText: text,
      targetRankNumber: '２',
      action: '登記名義人更正',
    })
  })

  it.each([
    '３７番登記名義人表示変更抹消',
    '３７番登記名義人表示抹消',
  ])('未対応・抹消の目的「%s」は解析しない', (text) => {
    expect(parseHolderChangePurpose(text)).toBeNull()
  })
})
