import { describe, expect, it } from 'vitest'
import { parseHolderChangePurpose } from './parseHolderChangePurpose'

describe('parseHolderChangePurpose', () => {
  it('表示変更から対象番号と名変だけを取得する', () => {
    expect(parseHolderChangePurpose('３７番登記名義人表示変更')).toEqual({
      targetRankNumber: '３７',
      action: '登記名義人変更',
    })
  })

  it.each([
    '１番登記名義人住所変更',
    '２番所有権登記名義人氏名更正',
    '２番登記名義人住所変更、氏名更正',
  ])('変更・更正の詳細を目的欄では解析しない: %s', (text) => {
    expect(parseHolderChangePurpose(text)).toEqual({
      targetRankNumber: text.startsWith('１') ? '１' : '２',
      action: '登記名義人変更',
    })
  })

  it.each([
    '３７番登記名義人表示変更抹消',
    '３７番登記名義人表示抹消',
  ])('未対応・抹消の目的「%s」は解析しない', (text) => {
    expect(parseHolderChangePurpose(text)).toBeNull()
  })
})
