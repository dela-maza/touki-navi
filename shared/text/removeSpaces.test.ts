import {describe, expect, it} from 'vitest'
import {removeSpaces, removeSpacesAndLineBreaks} from './removeSpaces'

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

describe('removeSpacesAndLineBreaks', () => {
    it('半角・全角空白と、PDFの改行記号・CRLF・LFを除去する', () => {
        expect(removeSpacesAndLineBreaks('令和 ６年↩　４月\r\n１日\n売買'))
            .toBe('令和６年４月１日売買')
    })
})
