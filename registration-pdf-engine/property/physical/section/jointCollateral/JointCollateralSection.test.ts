import {describe, expect, test} from 'vitest'
import {JointCollateralSection} from './JointCollateralSection'

const rawSectionText = `┃共同担保目録┃
┠
┃記号及び番号│第４８７７号│調製│平成２５年３月１９日┃
┠
┃番号│担保の目的である権利の表示│順位番号│予備┃
┠
┃１│あきる野市雨間字長者久保　３５５番７の土地│７│[margin]┃
┠
┃２│あきる野市雨間字長者久保　３５５番１の土地│１０│[margin]┃
┃│椻木麻里奈、椻木清文持分││┃
┗`

describe('JointCollateralSection', () => {
    test('2つのFixFrameとTableFrameを生成する', () => {
        const section = JointCollateralSection.fromRawSectionText(
            rawSectionText,
        )

        expect(section.symbolAndNumber.value).toBe('第４８７７号')
        expect(section.adjustment.value).toBe('平成２５年３月１９日')
        expect(section.tableFrame.rows).toHaveLength(2)
        expect(section.tableFrame.rows[1]).toEqual({
            number: '２',
            securedRightDescription:
                'あきる野市雨間字長者久保　３５５番１の土地↩' +
                '椻木麻里奈、椻木清文持分',
            rankNumber: '１０',
            remarks: '[margin]',
        })
    })

    test('解析結果をJSON文字列へ変換する', () => {
        const section = JointCollateralSection.fromRawSectionText(
            rawSectionText,
        )
        const json = JSON.parse(section.toJson())

        expect(json.sectionType).toBe('共同担保目録')
        expect(json.symbolAndNumber.value).toBe('第４８７７号')
        expect(json.tableFrame.rows).toHaveLength(2)
    })
})
