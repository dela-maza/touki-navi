import { describe, expect, it } from 'vitest'
import { detectRankType } from './detectRankType'

describe('detectRankType', () => {
  it.each([
    ['１', '主登記'],
    ['付記１号', '付記登記'],
    ['付記１号の付記１号', '付記の付記登記'],
    ['付記１号の付記１号の付記１号', '付記の付記の付記登記'],
  ])('%s の階層を判定する', (rankString, expected) => {
    expect(detectRankType(rankString)).toBe(expected)
  })

  it.each(['', '　', '付記１号の付記１号の付記１号の付記１号'])(
    '階層を判定できない %s は null を返す',
    (rankString) => {
      expect(detectRankType(rankString)).toBeNull()
    },
  )
})
