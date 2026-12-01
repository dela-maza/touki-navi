import { describe, expect, it } from 'vitest'
import { TableFrame } from '../../../section/frame/TableFrame'
import { SectionType } from '../../../section/SectionType'
import { RightSection } from '../../../section/right/RightSection'
import { createRightTableRow } from '../../../section/right/RightTableRow'
import { createRightRegistration } from './createRightRegistration'
import { extractChildren, extractDescendants, findParentRow, getParentRowID } from './rowRelations'

function row(rankNumber: string) {
  return createRightTableRow([rankNumber, '所有権移転', '平成３年５月１６日↩第９７６１号', '原因　売買'])
}

function section(rows: ReturnType<typeof row>[]): RightSection {
  return new RightSection('', SectionType.KOU_RIGHT, new TableFrame(rows))
}

describe('extractChildren', () => {
  it('直下の付記だけを取り出し、孫や別の主登記を除く', () => {
    const registration = createRightRegistration(section([
      row('１'), row('付記１号'), row('付記１号の付記１号'), row('付記２号'),
      row('２'), row('付記１号'),
    ]))
    expect(registration).not.toBeNull()

    expect(extractChildren(registration!, '1').map((child) => child.id)).toEqual(['1-1', '1-2'])
    expect(extractChildren(registration!, '1-1').map((child) => child.id)).toEqual(['1-1-1'])
  })

  it('同順位記号を含む親 ID でも子を特定する', () => {
    const registration = createRightRegistration(section([row('１')]))!
    const base = registration.rows[0]
    const rows = [
      { ...base, id: '1(あ)' },
      { ...base, id: '1(あ)-1' },
      { ...base, id: '1あ-2' },
    ]

    expect(extractChildren({ sectionType: SectionType.KOU_RIGHT, rows }, '1(あ)').map((child) => child.id)).toEqual(['1(あ)-1'])
  })
})

describe('getParentRowID', () => {
  it('直近の親 ID を返す', () => {
    expect(getParentRowID('1')).toBeNull()
    expect(getParentRowID('1-1')).toBe('1')
    expect(getParentRowID('1-1-2')).toBe('1-1')
  })
})

describe('findParentRow / extractDescendants', () => {
  it('親行と子孫を区別し、別の主登記の行を含めない', () => {
    const registration = createRightRegistration(section([
      row('１'), row('付記１号'), row('付記１号の付記１号'), row('付記２号'), row('２'),
    ]))!

    expect(findParentRow(registration, '1-1-1')?.id).toBe('1-1')
    expect(findParentRow(registration, '1')).toBeNull()
    expect(extractDescendants(registration.rows, '1').map((descendant) => descendant.id))
      .toEqual(['1-1', '1-1-1', '1-2'])
  })
})
