import {describe, expect, test} from 'vitest'
import {formatPdfText} from './formatPdfText'

describe('formatPdfText', () => {
    test('ページ区切り行を除去する', () => {
        expect(formatPdfText(
            '--- Page 1 ---\n1ページ目\n\n--- Page 12 ---\n2ページ目',
        )).toBe('1ページ目\n2ページ目')
    })

    test('太線を除去する', () => {
        expect(formatPdfText('┏━━━━┯━━┓'))
            .toBe('┏┓')
    })

    test('細線を除去する', () => {
        expect(formatPdfText('┠────┬───┨'))
            .toBe('┠')
    })

    test('罫線を保持し、半角空白を全角空白にする', () => {
        expect(formatPdfText('┃ 所 在│あきる野市 ┃'))
            .toBe('┃　所　在│あきる野市　┃')
    })

    test('左罫線と①の間にある全角・半角スペースを除去する', () => {
        expect(formatPdfText('┃ 　 ① 地 番 │'))
            .toBe('┃①　地　番　│')
    })

    test('同じ外枠内の表題部を独立したSectionへ分割する', () => {
        expect(formatPdfText(
            '┃　表　題　部　（敷地権の目的である土地の表示）┃',
        )).toBe(
            '┗┛\n┏┓\n' +
            '┃　表　題　部　（敷地権の目的である土地の表示）┃',
        )
    })

    test('敷地権の表示を独立したSectionへ分割する', () => {
        expect(formatPdfText(
            '┃　表　題　部　（敷地権の表示）┃',
        )).toBe(
            '┗┛\n┏┓\n' +
            '┃　表　題　部　（敷地権の表示）┃',
        )
    })

    test('所有者を独立したSectionへ分割する', () => {
        expect(formatPdfText(
            '┃所　有　者│東京都渋谷区神宮前六丁目１２番１８号┃',
        )).toBe(
            '┗┛\n┏┓\n' +
            '┃所　有　者│東京都渋谷区神宮前六丁目１２番１８号┃',
        )
    })

    test('不要な罫線の交点を除去する', () => {
        expect(formatPdfText('┏━┯━┓\n┠─┴┬┼┨\n┗━┷━┛'))
            .toBe('┏┓\n┠\n┗┛')
    })

    test('余白を表すPDF特殊文字を解析用記号へ置換する', () => {
        expect(formatPdfText('┃筆界特定│┃'))
            .toBe('┃筆界特定│[margin]┃')
    })

    test('旧地積を示すPDF外字を「旧」に置換する', () => {
        expect(formatPdfText('┃８３：５４│'))
            .toBe('┃旧８３：５４│')
    })

    test('PDF外字の舛を通常の文字に置換する', () => {
        expect(formatPdfText('┃│')).toBe('┃舛│')
    })

    test('余白抹消を表すPDF特殊文字を解析用記号へ置換する', () => {
        expect(formatPdfText('┃┃'))
            .toBe('┃[deletedMargin]┃')
    })

    test('共同担保目録の記号外字をあからんへ置換する', () => {
        const rawSymbols = Array.from(
            {length: 46},
            (_, index) => String.fromCodePoint(0xE178 + index),
        ).join('')
        const kana =
            'あいうえお' +
            'かきくけこ' +
            'さしすせそ' +
            'たちつてと' +
            'なにぬねの' +
            'はひふへほ' +
            'まみむめも' +
            'やゆよ' +
            'らりるれろ' +
            'わをん'
        const expected = [...kana]
            .map(character => `（${character}）`)
            .join('')

        expect(formatPdfText(rawSymbols)).toBe(expected)
    })

    test('縦向き括弧のPDF外字列を解析用記号へ置換する', () => {
        expect(formatPdfText(
            '４',
        )).toBe('〈４〉')
    })
})
