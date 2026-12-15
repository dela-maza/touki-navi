import {describe, expect, test} from 'vitest'
import {SectionType} from '../SectionType'
import {RightSection} from './RightSection'

const rawSectionText = `┃権利部（甲区）（所有権に関する事項）┃
┠
┃順位番号│登記の目的│受付年月日・受付番号│権利者その他の事項┃
┠
┃１│所有権保存│平成５年１２月１４日│原因　平成５年１１月３０日売買┃
┃││第２４６０５号│所有者　東京都世田谷区等々力六丁目┃
┃├││┃
┃付記１号│１番登記名義人住所変更│令和７年２月５日│原因　平成２４年３月３１日住所移転┃
┃││第２５００号│住所　さいたま市見沼区東大宮五丁目┃
┗`

describe('RightSection', () => {
    test('主登記と付記登記をフラットなTableとして生成する', () => {
        const section = RightSection.fromRawSectionText(
            rawSectionText,
            SectionType.KOU_RIGHT,
        )

        expect(section.tableFrame.rows).toHaveLength(2)
        expect(section.tableFrame.rows[0]).toEqual({
            rankNumber: '１',
            registrationPurpose: '所有権保存',
            receipt: {
                originalText: '平成５年１２月１４日↩第２４６０５号',
                dateText: '平成５年１２月１４日',
                numberText: '２４６０５',
            },
            matter: {
                originalText: '原因　平成５年１１月３０日売買↩' +
                    '所有者　東京都世田谷区等々力六丁目',
                records: {
                    原因: '平成５年１１月３０日売買',
                    所有者: '東京都世田谷区等々力六丁目',
                },
                remainingText: '',
            },
        })
        expect(section.tableFrame.rows[1].rankNumber).toBe('付記１号')
    })

    test('解析結果をJSON文字列へ変換する', () => {
        const section = RightSection.fromRawSectionText(
            rawSectionText,
            SectionType.KOU_RIGHT,
        )
        const json = JSON.parse(section.toJson())

        expect(json.sectionType).toBe('権利部甲区')
        expect(json.tableFrame.rows).toHaveLength(2)
        expect(json.tableFrame.rows[1].registrationPurpose)
            .toBe('１番登記名義人住所変更')
    })

    test('権利者その他の事項の字下げを物理行ごとに保持する', () => {
        const sectionText = `┃権利部（甲区）（所有権に関する事項）┃
┠
┃順位番号│登記の目的│受付年月日・受付番号│権利者その他の事項┃
┠
┃１│所有権一部移転│昭和５４年８月３０日│共有者　熊本市渡鹿五丁目２２番１７号┃
┃││第４２０４４号│\u3000持分８８０００分の２８１８┃
┃│││\u3000後　藤　恵　美　子┃
┗`
        const section = RightSection.fromRawSectionText(
            sectionText,
            SectionType.KOU_RIGHT,
        )

        expect(section.tableFrame.rows[0].matter.originalText).toBe(
            '共有者　熊本市渡鹿五丁目２２番１７号↩' +
            '　持分８８０００分の２８１８↩' +
            '　後　藤　恵　美　子',
        )
    })
})
