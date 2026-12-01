import { describe, expect, it } from 'vitest'
import type { Rank } from '../rank/Rank'
import { RankType } from '../rank/RankType'
import { parseRank } from '../rank/parseRank'
import { createRowID } from './createRowID'

function rank(text: string): Rank {
  const parsed = parseRank(text)
  if (parsed === null) throw new Error(`順位番号を解析できません: ${text}`)
  return parsed
}

describe('createRowID', () => {
  it('主登記と付記の各階層を ID にする', () => {
    expect(createRowID(rank('１'), null)).toBe('1')
    expect(createRowID(rank('付記２号'), '１')).toBe('1-2')
    expect(createRowID(rank('付記２号の付記３号'), '１')).toBe('1-2-3')
    expect(createRowID(rank('付記２号の付記３号の付記４号'), '１')).toBe('1-2-3-4')
  })

  it('付記の主登記番号が分からなければ ID を作らない', () => {
    expect(createRowID(rank('付記１号'), null)).toBeNull()
  })

  it('主登記の同順位記号を親 ID に残し、付記 ID はその後ろに付ける', () => {
    expect(createRowID(rank('１（あ）'), null)).toBe('1（あ）')
    expect(createRowID(rank('付記１号'), '1（あ）')).toBe('1（あ）-1')
    expect(createRowID(rank('付記１号（あ）'), '1（あ）')).toBe('1（あ）-1（あ）')
    expect(createRowID(rank('付記１号（あ）の付記２号（い）'), '1（あ）')).toBe('1（あ）-1（あ）-2（い）')
  })

  it('階層と型が食い違う Rank は採用しない', () => {
    const invalid: Rank = {
      ...rank('付記１号'),
      items: [{ type: RankType.APPENDIX_OF_APPENDIX, value: '付記１号' }],
    }
    expect(createRowID(invalid, '１')).toBeNull()
  })
})
