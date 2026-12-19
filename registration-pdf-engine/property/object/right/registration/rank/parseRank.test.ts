import { describe, expect, it } from 'vitest'
import { Rank } from './Rank'

describe('Rank.fromText', () => {
  it('主登記と付記の各階層を分ける', () => {
    expect(Rank.fromText('１')).toEqual({
      originalText: '１',
      value: ['１'],
    })
    expect(Rank.fromText('付記１号の付記２号の付記３号')).toEqual({
      originalText: '付記１号の付記２号の付記３号',
      value: ['１', '２', '３'],
    })
  })

  it('PDF由来の改行と空白をまたいで読む', () => {
    expect(Rank.fromText('付記１号 ↩　の付記１号')).toEqual({
      originalText: '付記１号 ↩　の付記１号',
      value: ['１', '１'],
    })
  })

  it('下線記号を除いて順位を解析し、原文には残す', () => {
    expect(Rank.fromText('_付記１号_')).toMatchObject({
      originalText: '_付記１号_',
      value: ['１'],
    })
  })

  it('付記の深さを返し、主登記を補って全角の順位を組み立てる', () => {
    const mainRank = Rank.fromText('７（あ）')
    const appendix = Rank.fromText('付記２号')
    const nestedAppendix = Rank.fromText('付記２号の付記３号（い）')

    expect(mainRank?.getAppendixDepth()).toBe(0)
    expect(appendix?.getAppendixDepth()).toBe(1)
    expect(nestedAppendix?.getAppendixDepth()).toBe(2)
    expect(nestedAppendix?.getFullLocation(mainRank)).toEqual(['７（あ）', '２', '３（い）'])
    expect(nestedAppendix?.getFullLocation(appendix)).toBeNull()
  })

  it('番号欄として読めない文字列は採用しない', () => {
    expect(Rank.fromText('付記１号の')).toBeNull()
    expect(Rank.fromText('付記1号')).toBeNull()
  })
})
