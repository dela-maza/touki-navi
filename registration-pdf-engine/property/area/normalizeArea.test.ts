import {describe, expect, it} from 'vitest'
import {normalizeArea} from './normalizeArea'

describe('normalizeArea', () => {
    it.each([
        ['１４：８５', '１４．８５'],
        ['１１１７：', '１１１７'],
        ['８５：', '８５'],
        ['１４：８５：', '１４．８５'],
        ['[margin] ：', '[margin]'],
    ])('%sを%sへ正規化する', (area, expected) => {
        expect(normalizeArea(area)).toBe(expected)
    })
})
