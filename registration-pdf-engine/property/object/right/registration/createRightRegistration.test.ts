import { describe, expect, it } from 'vitest'
import { createRightTableRow, type RightTableRow } from '../../../physical/section/right/RightTableRow'
import { TableFrame } from '../../../physical/frame/TableFrame'
import { SectionType } from '../../../physical/section/SectionType'
import { RightSection } from '../../../physical/section/right/RightSection'
import { createRightRegistration } from './createRightRegistration'
import { findRowById } from './RightRegistration'

function row(rankNumber: string): RightTableRow {
  return createRightTableRow([
    rankNumber,
    '所有権移転',
    '平成３年５月１６日↩第９７６１号',
    '原因　平成３年５月１６日売買',
  ])
}

function section(rows: readonly RightTableRow[]): RightSection {
  return new RightSection('', SectionType.KOU_RIGHT, new TableFrame(rows))
}

describe('createRightRegistration', () => {
  it('主登記が変わるたびに付記の ID の起点を更新する', () => {
    const registration = createRightRegistration(section([
      row('１'),
      row('付記１号'),
      row('付記１号の付記１号'),
      row('２'),
      row('付記１号'),
    ]))

    expect(registration?.rows.map((row) => registration.getRowId(row))).toEqual([
      '1', '1-1', '1-1-1', '2', '2-1',
    ])
  })

  it('孤立した付記や解析できない行を黙って落とさない', () => {
    expect(createRightRegistration(section([row('付記１号')]))).toBeNull()
    expect(createRightRegistration(section([row('１'), row('')]))).toBeNull()
  })

  it('順位番号のない余白行を飛ばし、後続の登記行を残す', () => {
    const margin = createRightTableRow(['', '[margin]', '[margin]', '移記の注記'])
    const deletedMargin = createRightTableRow(['', '[deletedMargin]', '[margin]', '抹消の注記'])
    const registration = createRightRegistration(section([row('１'), margin, deletedMargin, row('２')]))
    expect(registration?.rows.map((row) => registration.getRowId(row))).toEqual(['1', '2'])
  })

  it('同じ ID が二度現れたら生成を止める', () => {
    expect(createRightRegistration(section([row('１'), row('付記１号'), row('付記１号')]))).toBeNull()
  })

  it('ID に対応する行を探し、存在しなければ null を返す', () => {
    const registration = createRightRegistration(section([row('１'), row('付記１号')]))!
    expect(findRowById(registration, '1-1')).toBe(registration.rows[1])
    expect(findRowById(registration, '2')).toBeNull()
  })
})
