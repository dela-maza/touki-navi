import { describe, expect, it } from 'vitest'
import { getSameRankSymbol } from './getSameRankSymbol'

describe('getSameRankSymbol', () => {
  it('主登記の同順位記号を返す', () => {
    expect(getSameRankSymbol('_１（あ）_')).toBe('（あ）')
    expect(getSameRankSymbol('付記１号（い）')).toBe('（い）')
    expect(getSameRankSymbol('１')).toBeNull()
    expect(getSameRankSymbol('付記１号')).toBeNull()
  })
})
