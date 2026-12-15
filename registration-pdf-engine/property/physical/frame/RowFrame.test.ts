import {describe, expect, it} from 'vitest'
import {RowFrame} from './RowFrame'

/* eslint-disable no-irregular-whitespace */
const rawSectionText = `┠
　　　┃所　　　在│相模原市相武台二丁目 １１０２番地２　　　　　　　　　　　　│　　　　　　　　　　　　　　　　┃
　　　┃　　　　　├
　　　┃　　　　　│相模原市南区相武台二丁目　１１０２番地２　　　　　　　　　　│平成２２年４月１日区制施行　　　　　　┃
　　　┃　　　　　│　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　│平成２２年４月２８日登記　　　　　　　┃
　　　┠`
/* eslint-enable no-irregular-whitespace */

describe('RowFrame', () => {
    it('所在の変更履歴を解析する', () => {
        const rowFrame = RowFrame.fromRawSectionText(rawSectionText, '所在')

        expect(rowFrame.label).toBe('所在')
        expect(rowFrame.rows).toEqual([
            {
                registrationMatter: '相模原市相武台二丁目１１０２番地２',
                causeAndDate: '',
            },
            {
                registrationMatter: '相模原市南区相武台二丁目１１０２番地２',
                causeAndDate:
                    '平成２２年４月１日区制施行↩' +
                    '平成２２年４月２８日登記',
            },
        ])
    })

    it('対象のlabelがなければエラーにする', () => {
        expect(() => RowFrame.fromRawSectionText(rawSectionText, '家屋番号'))
            .toThrow('RowFrame「家屋番号」を取得できません。')
    })

    it('labelに空白が含まれていても空白を除去して保持する', () => {
        const rowFrame = RowFrame.fromRawSectionText(rawSectionText, '所　在')

        expect(rowFrame.label).toBe('所在')
    })

    it('登記事項に含まれる物理改行を削除する', () => {
        const wrappedLocationText = `┃所在│相模原市南区相武台二丁目│区制施行┃
┃│１１０２番地２│登記┃
┠`
        const rowFrame = RowFrame.fromRawSectionText(
            wrappedLocationText,
            '所在',
        )

        expect(rowFrame.rows[0]).toEqual({
            registrationMatter: '相模原市南区相武台二丁目１１０２番地２',
            causeAndDate: '区制施行↩登記',
        })
    })

    it('変更履歴の最後の登記事項を現在値として返す', () => {
        const rowFrame = RowFrame.fromRawSectionText(rawSectionText, '所在')

        expect(rowFrame.current)
            .toBe('相模原市南区相武台二丁目１１０２番地２')
    })

    it('変更履歴が空なら現在値を返さない', () => {
        const rowFrame = new RowFrame('所在', [])

        expect(() => rowFrame.current)
            .toThrow('RowFrame「所在」の現在値を取得できません。')
    })

    it('最後の登記事項に下線があればエラーにする', () => {
        const rowFrame = new RowFrame('所在', [
            {
                registrationMatter: '_相模原市南区相武台二丁目_',
                causeAndDate: '住所変更',
            },
        ])

        expect(() => rowFrame.current)
            .toThrow('RowFrame「所在」の現在値に下線が残っています。')
    })
})
