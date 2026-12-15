import { describe, expect, it } from 'vitest'
import { SectionType } from '../../../physical/section/SectionType'
import { createRightTableRow } from '../../../physical/section/right/RightTableRow'
import { RightRegistrationRow } from '../registration/RightRegistration'
import { isSoleOwnership } from './isSoleOwnership'

function row(rankNumber: string, purpose: string, matter: string): RightRegistrationRow {
  const tableRow = createRightTableRow([
    rankNumber,
    purpose,
    '令和７年１月６日↩第１５６号',
    matter,
  ])
  const registrationRow = RightRegistrationRow.fromTableRow(tableRow, SectionType.KOU_RIGHT)
  if (registrationRow === null) throw new Error('テスト用の登記行を作れません。')
  return registrationRow
}

describe('isSoleOwnership', () => {
  it('最新の所有権取得行に所有者があれば単独所有とする', () => {
    expect(isSoleOwnership([
      row('１', '所有権保存', '共有者　熊本市中央区大江四丁目１０番１号↩　持分２分の１↩　甲　乙'),
      row('２', '共有者全員持分全部移転', '所有者　熊本市中央区大江四丁目１０番１号↩　甲　乙'),
    ])).toBe(true)
  })

  it('所有権更正の共有者を採用し、抹消済み更正なら前の行を見る', () => {
    const base = row('１', '所有権保存', '所有者　熊本市中央区大江四丁目１０番１号↩　甲　乙')
    const matter = '共有者　熊本市中央区大江四丁目１０番１号↩　持分２分の１↩　甲　乙'
    const correction = row('付記１号', '１番所有権更正', matter)
    const canceledCorrection = row('_付記１号_', '１番所有権更正', matter)
    expect(isSoleOwnership([base, correction])).toBe(false)
    expect(isSoleOwnership([base, canceledCorrection])).toBe(true)
  })

  it('名義人項目がなければ推測せず null を返す', () => {
    expect(isSoleOwnership([
      row('１', '所有権保存', '原因　令和７年１月６日売買'),
    ])).toBeNull()
  })
})
