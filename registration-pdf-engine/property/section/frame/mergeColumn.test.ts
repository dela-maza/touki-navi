import {describe, expect, it} from 'vitest'
import {mergeColumn} from './mergeColumn'

describe('mergeColumn', () => {
    it('複数の物理セルをLINE_BREAKで結合する', () => {
        expect(mergeColumn(['相模原市', '', '南区相武台']))
            .toBe('相模原市↩南区相武台')
    })

    it('指定された区切り文字を残して結合する', () => {
        expect(mergeColumn(
            ['分筆', '〔昭和４７年６月１６日〕'],
            '\n',
        )).toBe('分筆\n〔昭和４７年６月１６日〕')
    })

    it('継続行の空欄を表す記号を除外する', () => {
        expect(mergeColumn(['１４：８５', '：']))
            .toBe('１４：８５')
    })
})
