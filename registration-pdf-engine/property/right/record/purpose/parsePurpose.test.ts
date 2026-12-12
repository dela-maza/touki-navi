import { describe, expect, it } from 'vitest'
import { Purpose } from './Purpose'

describe('Purpose.fromText', () => {
  it('移転を解析する', () => {
    expect(Purpose.fromText('所有権移転').details).toMatchObject({
      originalText: '所有権移転',
      action: '移転',
      target: { subject: '所有権' },
    })
  })

  it('名義人変更を解析する', () => {
    expect(Purpose.fromText('３７番登記名義人表示変更').details).toEqual({
      originalText: '３７番登記名義人表示変更',
      action: '登記名義人変更',
      targetRankNumber: '３７',
    })
  })

  it('名義人更正を変更と区別する', () => {
    expect(Purpose.fromText('２番登記名義人氏名更正').details).toEqual({
      originalText: '２番登記名義人氏名更正',
      action: '登記名義人更正',
      targetRankNumber: '２',
    })
  })

  it('未対応の目的も原文を残す', () => {
    expect(Purpose.fromText('抵当権設定').details).toEqual({ originalText: '抵当権設定', action: null })
  })
})
