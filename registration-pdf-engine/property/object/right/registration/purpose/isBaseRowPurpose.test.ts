import { describe, expect, it } from 'vitest'
import { SectionType } from '../../../../physical/section/SectionType'
import { createRightTableRow } from '../../../../physical/section/right/RightTableRow'
import type { RightSection } from '../../../../physical/section/right/RightSection'
import { RightRegistrationRow } from '../RightRegistration'
import { OwnershipRight } from '../../model/ownership/OwnershipRight'

function createRow(rank: string, purpose: string, sectionType: RightSection['sectionType']) {
  const rawRow = createRightTableRow([rank, purpose, '', ''])
  return RightRegistrationRow.fromTableRow(rawRow, sectionType)!
}

describe('RightRegistrationRow.isBase', () => {
  it('甲区は主登記を起点にし、差押やその抹消も含める', () => {
    const sectionType = SectionType.KOU_RIGHT
    expect(createRow('１', '所有権保存', sectionType).isBase(sectionType)).toBe(true)
    expect(createRow('２', '所有権移転', sectionType).isBase(sectionType)).toBe(true)
    expect(createRow('３', '差押', sectionType).isBase(sectionType)).toBe(true)
    expect(createRow('４', '３番差押登記抹消', sectionType).isBase(sectionType)).toBe(true)
    expect(createRow('付記１号', '２番登記名義人住所変更', sectionType).isBase(sectionType)).toBe(false)

    expect(OwnershipRight.isOwnershipStartingRow(createRow('３', '差押', sectionType))).toBe(false)
    expect(OwnershipRight.isOwnershipStartingRow(createRow('４', '３番差押登記抹消', sectionType))).toBe(false)
  })

  it('乙区は設定を起点にし、付記の設定も含める', () => {
    const sectionType = SectionType.OTSU_RIGHT
    expect(createRow('１', '地上権設定', sectionType).isBase(sectionType)).toBe(true)
    expect(createRow('付記１号', '１番地上権抵当権設定', sectionType).isBase(sectionType)).toBe(true)
    expect(createRow('付記２号', '抵当権移転', sectionType).isBase(sectionType)).toBe(false)
    expect(createRow('２', '不動産売買先取特権保存', sectionType).isBase(sectionType)).toBe(false)
  })
})
