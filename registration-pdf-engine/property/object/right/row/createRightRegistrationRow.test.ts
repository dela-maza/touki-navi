import { describe, expect, it } from 'vitest'
import { createReceiptRecord } from '../../../section/right/ReceiptRecord'
import { createRightTableRow } from '../../../section/right/RightTableRow'
import { SectionType } from '../../../section/SectionType'
import { createRightRegistrationRow } from './createRightRegistrationRow'

const mainRow = createRightTableRow([
  '１',
  '所有権移転',
  '平成３年５月１６日↩第９７６１号',
  '原因　平成３年５月１６日売買↩所有者　川崎市宮前区宮前平三丁目９番地１９',
])

describe('createRightRegistrationRow', () => {
  it('原文を保持し、四列の解析結果と主登記 ID を作る', () => {
    expect(createRightRegistrationRow(mainRow, null, SectionType.KOU_RIGHT)).toMatchObject({
      id: '1',
      row: mainRow,
      rank: { items: [{ type: '主登記', value: '１' }] },
      isCanceled: false,
      purpose: { action: '移転', target: { subject: '所有権' } },
      tags: [
        { kind: 'right', value: '所有権' },
        { kind: 'action', value: '移転' },
      ],
      createsRight: true,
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

  it('付記の ID に現在の主登記番号を付ける', () => {
    const row = { ...mainRow, rankNumber: '付記２号の付記１号' }
    expect(createRightRegistrationRow(row, '１', SectionType.KOU_RIGHT)?.id).toBe('1-2-1')
    expect(createRightRegistrationRow(row, null, SectionType.KOU_RIGHT)).toBeNull()
  })

  it('順位番号欄の下線記号を保持し、抹消済みとして扱う', () => {
    const row = { ...mainRow, rankNumber: '_１_' }
    expect(createRightRegistrationRow(row, null, SectionType.KOU_RIGHT)).toMatchObject({
      id: '1',
      isCanceled: true,
      rank: { originalText: '_１_', items: [{ type: '主登記', value: '１' }] },
    })
  })

  it('未対応の目的と解析できない受付欄でも原文を残す', () => {
    const row = { ...mainRow, registrationPurpose: '抵当権設定', receipt: createReceiptRecord('') }
    expect(createRightRegistrationRow(row, null, SectionType.OTSU_RIGHT)).toMatchObject({
      purpose: { originalText: '抵当権設定', action: null },
      tags: [
        { kind: 'right', value: '抵当権' },
        { kind: 'action', value: '設定' },
      ],
      createsRight: true,
      receipt: null,
    })
  })

  it('順位番号を解析できない行は作らない', () => {
    expect(createRightRegistrationRow({ ...mainRow, rankNumber: '' }, null, SectionType.KOU_RIGHT)).toBeNull()
  })
})
