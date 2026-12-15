import { describe, expect, it } from 'vitest'
import { MatterRecord } from '../../../physical/section/right/MatterRecord'
import { pickCompanyCorporateNumber } from './pickCompanyCorporateNumber'

describe('pickCompanyCorporateNumber', () => {
  it('原文の全角数字を返し、指定時だけ半角にする', () => {
    const matter = MatterRecord.fromText('会社法人等番号　０１２３４５６７８９０１')
    expect(pickCompanyCorporateNumber(matter)).toBe('０１２３４５６７８９０１')
    expect(pickCompanyCorporateNumber(matter, true)).toBe('012345678901')
    const wrapped = MatterRecord.fromText('会社法人等番号　２９００－０１－０６３１↩　８９')
    expect(pickCompanyCorporateNumber(wrapped)).toBe('２９０００１０６３１８９')
  })

  it('記載がない場合や12桁でない場合は null を返す', () => {
    expect(pickCompanyCorporateNumber(MatterRecord.fromText('所有者　株式会社甲'))).toBeNull()
    expect(pickCompanyCorporateNumber(MatterRecord.fromText('会社法人等番号　１２３'))).toBeNull()
  })
})
