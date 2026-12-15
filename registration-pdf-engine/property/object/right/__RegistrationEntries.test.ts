import { describe, expect, it } from 'vitest'
import { SectionType } from '../../physical/section/SectionType'
import { createRightTableRow } from '../../physical/section/right/RightTableRow'
import { RightRegistration } from './registration/RightRegistration'
import { TableFrame } from '../../physical/frame/TableFrame'
import { RightSection } from '../../physical/section/right/RightSection'
import { createRegistrationEntries } from './__RegistrationEntries'

describe('createRegistrationEntries', () => {
  it('受付番号のない職権の本店変更を法人の住所に反映する', () => {
    const base = createRightTableRow([
      '６', '島木広光持分全部移転', '令和６年８月３０日↩第２８２５０号',
      '原因　売買↩共有者　_福岡市西区大字羽根戸５９番１_↩　持分８分の１↩　株　式　会　社　Ｅ　Ｉ　Ｓ　Ｈ　Ｉ　Ｎ↩　会社法人等番号　２９００－０１－０６３１↩　８９',
    ])
    const change = createRightTableRow([
      '付記１号', '６番登記名義人住所変更', '[margin]',
      '原因　令和８年６月９日異動情報取得↩本店　福岡市西区大字羽根戸８７５番８↩令和８年６月１２日付記',
    ])
    const section = new RightSection('', SectionType.KOU_RIGHT, new TableFrame([base, change]))
    const registration = RightRegistration.fromSection(section)
    expect(registration).not.toBeNull()
    if (registration === null) return

    expect(createRegistrationEntries(registration)[0].holder).toMatchObject({
      name: '株式会社ＥＩＳＨＩＮ',
      address: '福岡市西区大字羽根戸８７５番８',
      companyCorporateNumber: '２９０００１０６３１８９',
    })
  })

  it('起点行の下線付き住所を子孫の名変で更新する', () => {
    const base = createRightTableRow([
      '１', '所有権移転', '令和３年１月１日↩第１号',
      '原因　売買↩所有者　_熊本市１番地_↩　奥　秀　史',
    ])
    const change = createRightTableRow([
      '付記１号', '１番登記名義人住所変更', '令和４年１月１日↩第２号',
      '原因　住所移転↩住所　熊本市２番地',
    ])
    const section = new RightSection('', SectionType.KOU_RIGHT, new TableFrame([base, change]))
    const registration = RightRegistration.fromSection(section)
    expect(registration).not.toBeNull()
    if (registration === null) return

    const entries = createRegistrationEntries(registration)
    expect(entries).toHaveLength(1)
    expect(entries[0].holder).toMatchObject({ name: '奥秀史', address: '熊本市２番地' })
  })

  it('同じ起点行の共有者を一人ずつのEntryにする', () => {
    const sourceRow = createRightTableRow([
      '１', '所有権移転', '令和３年１月１日↩第１号',
      '原因　売買↩共有者　熊本市１番地↩　持分２分の１↩　奥　秀　史↩　熊本市２番地↩　２分の１↩　奥　珠　紀',
    ])
    const section = new RightSection('', SectionType.KOU_RIGHT, new TableFrame([sourceRow]))
    const registration = RightRegistration.fromSection(section)
    expect(registration).not.toBeNull()
    if (registration === null) return

    const [row] = registration.rows
    const entries = createRegistrationEntries(registration)
    expect(entries.map((entry) => entry.holder?.name)).toEqual(['奥秀史', '奥珠紀'])
    expect(entries[0].holder?.share?.originalText).toBe('持分２分の１')
    expect(entries.every((entry) => entry.row === row)).toBe(true)
  })
})
