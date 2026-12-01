import { describe, expect, it } from 'vitest'
import { SectionType } from '../../../../section/SectionType'
import { parsePurpose } from './parsePurpose'
import { isBaseRowPurpose } from './isBaseRowPurpose'

describe('isBaseRowPurpose', () => {
  it('甲区は保存・移転を基点行にする', () => {
    expect(isBaseRowPurpose(parsePurpose('所有権保存'), SectionType.KOU_RIGHT)).toBe(true)
    expect(isBaseRowPurpose(parsePurpose('所有権移転'), SectionType.KOU_RIGHT)).toBe(true)
    expect(isBaseRowPurpose(parsePurpose('１番登記名義人住所変更'), SectionType.KOU_RIGHT)).toBe(false)
  })

  it('乙区は保存・設定を基点行にし、付記の設定も除外しない', () => {
    expect(isBaseRowPurpose(parsePurpose('地上権保存'), SectionType.OTSU_RIGHT)).toBe(true)
    expect(isBaseRowPurpose(parsePurpose('１番地上権抵当権設定'), SectionType.OTSU_RIGHT)).toBe(true)
    expect(isBaseRowPurpose(parsePurpose('抵当権移転'), SectionType.OTSU_RIGHT)).toBe(false)
  })
})
