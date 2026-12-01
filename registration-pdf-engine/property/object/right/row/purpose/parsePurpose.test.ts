import { describe, expect, it } from 'vitest'
import { parsePurpose } from './parsePurpose'

describe('parsePurpose', () => {
  it('移転を解析する', () => {
    expect(parsePurpose('所有権移転')).toMatchObject({
      originalText: '所有権移転',
      action: '移転',
      target: { subject: '所有権' },
    })
  })

  it('名義人変更を解析する', () => {
    expect(parsePurpose('３７番登記名義人表示変更')).toEqual({
      originalText: '３７番登記名義人表示変更',
      action: '登記名義人変更',
      targetRankNumber: '３７',
    })
  })

  it('名義人更正を変更と区別する', () => {
    expect(parsePurpose('２番登記名義人氏名更正')).toEqual({
      originalText: '２番登記名義人氏名更正',
      action: '登記名義人更正',
      targetRankNumber: '２',
    })
  })

  it('未対応の目的も原文を残す', () => {
    expect(parsePurpose('抵当権設定')).toEqual({ originalText: '抵当権設定', action: null })
  })
})
