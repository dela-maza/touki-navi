import { describe, expect, it } from 'vitest'
import { createReceiptRecord } from '../../section/right/ReceiptRecord'
import { createRightTableRow, type RightTableRow } from '../../section/right/RightTableRow'
import { SectionType } from '../../section/SectionType'
import { TableFrame } from '../../section/frame/TableFrame'
import { RightSection } from '../../section/right/RightSection'
import { RightRegistration } from './RightRegistration'

const mainRow = createRightTableRow([
  '１',
  '所有権移転',
  '平成３年５月１６日↩第９７６１号',
  '原因　平成３年５月１６日売買↩所有者　川崎市宮前区宮前平三丁目９番地１９',
])

function registration(sectionType: RightSection['sectionType'], ...rows: RightTableRow[]) {
  return RightRegistration.fromSection(new RightSection('', sectionType, new TableFrame(rows)))
}

describe('RightRegistration.fromSection の行解析', () => {
  it('原文を保持し、四列の解析結果を作る', () => {
    expect(registration(SectionType.KOU_RIGHT, mainRow)?.rows[0]).toMatchObject({
      row: mainRow,
      rank: { items: [{ type: '主登記', value: '１' }] },
      isCanceled: false,
      purpose: { details: { action: '移転', target: { subject: '所有権' } } },
      tags: [
        { kind: 'right', value: '所有権' },
        { kind: 'action', value: '移転' },
      ],
      receipt: {
        original: '平成３年５月１６日↩第９７６１号',
        date: '平成３年５月１６日',
        number: '９７６１',
      },
      matter: {
        records: {
          原因: '平成３年５月１６日売買',
          所有者: '川崎市宮前区宮前平三丁目９番地１９',
        },
      },
    })
  })

  it('付記登記の順位を読み取る', () => {
    const row = { ...mainRow, rankNumber: '付記２号の付記１号' }
    expect(registration(SectionType.KOU_RIGHT, mainRow, row)?.rows[1].rank.items)
      .toMatchObject([{ value: '付記２号' }, { value: '付記１号' }])
  })

  it('順位番号欄の下線記号を保持し、抹消済みとして扱う', () => {
    const row = { ...mainRow, rankNumber: '_１_' }
    expect(registration(SectionType.KOU_RIGHT, row)?.rows[0]).toMatchObject({
      isCanceled: true,
      rank: { originalText: '_１_', items: [{ type: '主登記', value: '１' }] },
    })
  })

  it('未対応の目的と解析できない受付欄でも原文を残す', () => {
    const row = { ...mainRow, registrationPurpose: '抵当権設定', receipt: createReceiptRecord('') }
    expect(registration(SectionType.OTSU_RIGHT, row)?.rows[0]).toMatchObject({
      purpose: { details: { originalText: '抵当権設定', action: null } },
      tags: [
        { kind: 'right', value: '抵当権' },
        { kind: 'action', value: '設定' },
      ],
      receipt: null,
    })
  })

  it('順位番号を解析できない行は作らない', () => {
    expect(registration(SectionType.KOU_RIGHT, { ...mainRow, rankNumber: '' })).toBeNull()
  })
})
