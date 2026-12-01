import { describe, expect, it } from 'vitest'
import { createPerson } from './createPerson'

describe('createPerson', () => {
  it('持分なしの登記事項から住所・氏名を作り、下線を残す', () => {
    expect(createPerson('_熊本市１番地_↩　奥　秀　史')).toMatchObject({
      kind: 'individual',
      name: '奥秀史',
      address: '_熊本市１番地_',
    })
    expect(createPerson('_熊本市１番地_↩　奥　秀　史')).not.toHaveProperty('share')
  })

  it('法人種別を判定し、分割済み原文からも作れる', () => {
    expect(createPerson({
      addressRaw: '東京都新宿区西新宿一丁目２６番１↩　号',
      nameRaw: '　株　式　会　社　安　田',
    })).toMatchObject({
      kind: 'corporate',
      name: '株式会社安田',
      address: '東京都新宿区西新宿一丁目２６番１号',
      companyCorporateNumber: null,
    })
  })
})
