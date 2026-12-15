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
      (sectionType === SectionType.KOU_RIGHT ? kou : otsu).getRowId(row),
    ])).toEqual([
      [SectionType.KOU_RIGHT, '2'],
      [SectionType.OTSU_RIGHT, '1'],
      [SectionType.KOU_RIGHT, '1'],
      [SectionType.OTSU_RIGHT, '2'],
      [SectionType.OTSU_RIGHT, '3'],
    ])
    expect(sorted[2].row.receipt).toEqual(sorted[3].row.receipt)
    expect(kou.rows.map((row) => kou.getRowId(row))).toEqual(['1', '2'])
  })
})
