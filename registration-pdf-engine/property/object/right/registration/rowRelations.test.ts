import { describe, expect, it } from 'vitest'
import { TableFrame } from '../../../physical/frame/TableFrame'
import { SectionType } from '../../../physical/section/SectionType'
import { RightSection } from '../../../physical/section/right/RightSection'
import { createRightTableRow } from '../../../physical/section/right/RightTableRow'
import { createRightRegistration } from './createRightRegistration'
import { extractChildren, extractDescendants, findParentRow, getParentRankLocation } from './rowRelations'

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
    if (registration === null) return

    expect(extractChildren(registration, '１').map((child) => child.rankLocation)).toEqual(['１-１', '１-２'])
    expect(extractChildren(registration, '１-１').map((child) => child.rankLocation)).toEqual(['１-１-１'])
  })

  it('同順位記号を含む親 ID でも子を特定する', () => {
    const registration = createRightRegistration(section([
      row('１（あ）'), row('付記１号'), row('１（い）'), row('付記２号'),
    ]))!

    expect(extractChildren(registration, '１（あ）').map((child) => child.rankLocation)).toEqual(['１（あ）-１'])
  })
})

describe('getParentRankLocation', () => {
  it('直近の親 ID を返す', () => {
    expect(getParentRankLocation('１')).toBeNull()
    expect(getParentRankLocation('１-１')).toBe('１')
    expect(getParentRankLocation('１-１-２')).toBe('１-１')
  })
})

describe('findParentRow / extractDescendants', () => {
  it('親行と子孫を区別し、別の主登記の行を含めない', () => {
    const registration = createRightRegistration(section([
      row('１'), row('付記１号'), row('付記１号の付記１号'), row('付記２号'), row('２'),
    ]))!

    expect(findParentRow(registration, '１-１-１')).toBe(registration.rows[1])
    expect(findParentRow(registration, '１')).toBeNull()
    expect(extractDescendants(registration, '１').map((descendant) => descendant.rankLocation))
      .toEqual(['１-１', '１-１-１', '１-２'])
  })
})
