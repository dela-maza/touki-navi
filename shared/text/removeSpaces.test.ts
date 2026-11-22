import {describe, expect, it} from 'vitest'
import {removeSpaces} from './removeSpaces'

describe('removeSpaces', () => {
    it('全角・半角空白をすべて削除する', () => {
        expect(removeSpaces('相模原市 相武台二丁目　１１０２番地２'))
            .toBe('相模原市相武台二丁目１１０２番地２')
    })

    it('改行は保持する', () => {
        expect(removeSpaces('原因 日付\n登記　日付'))
            .toBe('原因日付\n登記日付')
    })
})
