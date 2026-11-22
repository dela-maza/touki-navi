import { describe, expect, it } from 'vitest'
import { parseReceipt } from './parseReceipt'
import { sortReceipts } from './sortReceipts'

describe('parseReceipt', () => {
  it('物理改行を含む受付欄から日付と番号を読む', () => {
    const receipt = parseReceipt('平成５年１２月１４日↩第２４６０５号')

    expect(receipt).toMatchObject({
      originalText: '平成５年１２月１４日↩第２４６０５号',
      date: { original: '平成５年１２月１４日', dateKey: 19931214 },
      numberOriginal: '２４６０５',
      number: 24605,
    })
  })

  it('PDF由来の空白と実際の改行も除いて読む', () => {
    expect(parseReceipt('令和７年１月６日\n第 １５６ 号')?.number).toBe(156)
  })

  it.each([
    '',
    '[margin]',
    '平成５年２月３０日↩第２４６０５号',
    '平成５年１２月１４日↩第１２Ａ号',
    '平成５年１２月１４日↩第０号',
  ])('受付欄として読めない「%s」は null を返す', (text) => {
    expect(parseReceipt(text)).toBeNull()
  })
})

describe('sortReceipts', () => {
  it('受付日、同日なら受付番号で並べ、元の配列を変更しない', () => {
    const later = parseReceipt('令和７年１月６日↩第２００号')!
    const earlierSameDay = parseReceipt('令和７年１月６日↩第１５６号')!
    const previousDay = parseReceipt('令和７年１月５日↩第９００号')!
    const receipts = [later, earlierSameDay, previousDay]

    expect(sortReceipts(receipts)).toEqual([previousDay, earlierSameDay, later])
    expect(receipts).toEqual([later, earlierSameDay, previousDay])
  })
})
