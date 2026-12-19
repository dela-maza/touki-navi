import { describe, expect, it } from 'vitest'
import { TableFrame } from '../../../physical/frame/TableFrame'
import { RightSection } from '../../../physical/section/right/RightSection'
import { createRightTableRow } from '../../../physical/section/right/RightTableRow'
import { SectionType } from '../../../physical/section/SectionType'
import { createRightRegistration } from './createRightRegistration'
import { sortRowsByReceipt } from './sortRowsByReceipt'

type RightSectionType = typeof SectionType.KOU_RIGHT | typeof SectionType.OTSU_RIGHT

function registration(sectionType: RightSectionType, receipts: readonly string[]) {
  const rankNumbers = ['１', '２', '３']
  const rows = receipts.map((receipt, index) =>
    createRightTableRow([rankNumbers[index], '所有権移転', receipt, '原因　売買']),
  )
  return createRightRegistration(new RightSection('', sectionType, new TableFrame(rows)))!
}

describe('sortRowsByReceipt', () => {
  it('甲区・乙区を受付日と番号で並べ、同一受付と未解析の行を区別する', () => {
    const kou = registration(SectionType.KOU_RIGHT, [
      '令和７年１月６日↩第２００号',
      '令和７年１月５日↩第９００号',
    ])
    const otsu = registration(SectionType.OTSU_RIGHT, [
      '令和７年１月６日↩第１５６号',
      '令和７年１月６日↩第２００号',
      '',
    ])

    const sorted = sortRowsByReceipt([kou, otsu])
    expect(sorted.map(({ sectionType, row }) => [
      sectionType,
      row.rankLocation,
    ])).toEqual([
      [SectionType.KOU_RIGHT, '２'],
      [SectionType.OTSU_RIGHT, '１'],
      [SectionType.KOU_RIGHT, '１'],
      [SectionType.OTSU_RIGHT, '２'],
      [SectionType.OTSU_RIGHT, '３'],
    ])
    expect(sorted[2].row.receipt).toEqual(sorted[3].row.receipt)
    expect(kou.rows.map((row) => row.rankLocation)).toEqual(['１', '２'])
  })
})
