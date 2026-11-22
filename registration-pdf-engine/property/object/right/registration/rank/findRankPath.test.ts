import { describe, expect, it } from 'vitest'
import type { RightTableRow } from '../../../../section/right/RightTableRow'
import { findRankPath } from './findRankPath'

function row(rankNumber: string): RightTableRow {
  return {
    rankNumber,
    registrationPurpose: '',
    receipt: '',
    rightHolderAndOtherMatters: '',
  }
}

describe('findRankPath', () => {
  it('主登記から付記の付記の付記までの経路を返す', () => {
    const rows = [
      row('１'),
      row('付記１号'),
      row('付記１号の付記１号'),
      row('付記１号の付記１号の付記１号'),
    ]

    expect(findRankPath(rows, 3)).toEqual([
      { tableRowIndex: 0, rankString: '１', rankType: '主登記' },
      { tableRowIndex: 1, rankString: '付記１号', rankType: '付記登記' },
      { tableRowIndex: 2, rankString: '付記１号の付記１号', rankType: '付記の付記登記' },
      { tableRowIndex: 3, rankString: '付記１号の付記１号の付記１号', rankType: '付記の付記の付記登記' },
    ])
  })

  it('同じ階層の行を飛ばし、最も近い一段浅い行を親にする', () => {
    const rows = [
      row('１'),
      row('付記１号'),
      row('付記２号'),
      row('付記２号の付記１号'),
    ]

    expect(findRankPath(rows, 3)?.map((ancestor) => ancestor.tableRowIndex)).toEqual([0, 2, 3])
  })

  it('主登記自身は一要素の配列を返す', () => {
    expect(findRankPath([row('１')], 0)).toEqual([
      { tableRowIndex: 0, rankString: '１', rankType: '主登記' },
    ])
  })

  it('親の階層が欠けている場合は null を返す', () => {
    expect(findRankPath([row('１'), row('付記１号の付記１号')], 1)).toBeNull()
  })

  it('存在しない行は null を返す', () => {
    expect(findRankPath([row('１')], 1)).toBeNull()
  })
})
