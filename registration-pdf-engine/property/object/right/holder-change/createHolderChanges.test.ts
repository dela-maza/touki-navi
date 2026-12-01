import { describe, expect, it } from 'vitest'
import { SectionType } from '../../../section/SectionType'
import { createRightTableRow } from '../../../section/right/RightTableRow'
import { createRightRegistrationRow } from '../row/createRightRegistrationRow'
import { createHolderChanges } from './createHolderChanges'

describe('createHolderChanges', () => {
  it('名変だけを新しい順に返す', () => {
    const oldChange = createRightRegistrationRow(createRightTableRow([
      '付記１号', '１番登記名義人住所変更', '令和３年１月１日↩第１号',
      '原因　住所移転↩住所　熊本市１番地',
    ]), '1', SectionType.KOU_RIGHT)
    const other = createRightRegistrationRow(createRightTableRow([
      '付記２号', '所有権更正', '令和３年２月１日↩第２号',
      '原因　錯誤↩住所　熊本市２番地',
    ]), '1', SectionType.KOU_RIGHT)
    const newChange = createRightRegistrationRow(createRightTableRow([
      '付記３号', '１番登記名義人住所更正', '令和３年３月１日↩第３号',
      '原因　錯誤↩住所　熊本市３番地',
    ]), '1', SectionType.KOU_RIGHT)
    expect(oldChange).not.toBeNull()
    expect(other).not.toBeNull()
    expect(newChange).not.toBeNull()
    if (oldChange === null || other === null || newChange === null) return

    expect(createHolderChanges([oldChange, other, newChange]).map((change) => change.address))
      .toEqual(['熊本市３番地', '熊本市１番地'])
  })
})
