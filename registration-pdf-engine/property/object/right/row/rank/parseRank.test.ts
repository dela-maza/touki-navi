import { describe, expect, it } from 'vitest'
import { parseRank } from './parseRank'

describe('parseRank', () => {
  it('主登記と付記の各階層を分ける', () => {
    expect(parseRank('１')).toEqual({
      originalText: '１',
      items: [{ type: '主登記', value: '１' }],
    })
    expect(parseRank('付記１号の付記２号の付記３号')).toEqual({
      originalText: '付記１号の付記２号の付記３号',
      items: [
        { type: '付記登記', value: '付記１号' },
        { type: '付記の付記登記', value: '付記２号' },
        { type: '付記の付記の付記登記', value: '付記３号' },
      ],
    })
  })

  it('PDF由来の改行と空白をまたいで読む', () => {
    expect(parseRank('付記１号 ↩　の付記１号')).toEqual({
      originalText: '付記１号 ↩　の付記１号',
      items: [
        { type: '付記登記', value: '付記１号' },
        { type: '付記の付記登記', value: '付記１号' },
      ],
    })
  })

  it('下線記号を除いて順位を解析し、原文には残す', () => {
    expect(parseRank('_付記１号_')).toMatchObject({
      originalText: '_付記１号_',
      items: [{ type: '付記登記', value: '付記１号' }],
    })
  })

  it('番号欄として読めない文字列は採用しない', () => {
    expect(parseRank('付記１号の')).toBeNull()
    expect(parseRank('付記1号')).toBeNull()
  })
})
