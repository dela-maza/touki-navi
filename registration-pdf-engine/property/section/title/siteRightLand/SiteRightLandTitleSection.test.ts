import {describe, expect, it} from 'vitest'
import {TitleSectionType} from '../TitleSectionType'
import {SiteRightLandTitleSection} from './SiteRightLandTitleSection'

const rawSectionText = `┏┓
┃表題部（敷地権の目的である土地の表示）┃
┠
┃①土地の符号│②所在及び地番│③地目│④地積㎡│登記の日付┃
┠
┃１│福岡市南区塩原三丁目２００番│宅地│６３５：７５│平成２年５月１８日┃
┠
┃_２_│_福岡市南区塩原三丁目２００番２_│_宅地_│_２７３：６９_│_平成１２年９月５日全部抹消_┃
┗┛`

describe('SiteRightLandTitleSection', () => {
    it('敷地権目的土地の表示からTableFrameを生成する', () => {
        const section = SiteRightLandTitleSection.fromRawSectionText(
            rawSectionText,
        )

        expect(section.titleSectionType)
            .toBe(TitleSectionType.SITE_RIGHT_LAND)
        expect(section.tableFrame.rows).toHaveLength(2)
    })

    it('解析結果をJSON文字列へ変換する', () => {
        const section = SiteRightLandTitleSection.fromRawSectionText(
            rawSectionText,
        )
        const json = JSON.parse(section.toJson())

        expect(json.tableFrame.rows[0].landSymbol).toBe('１')
    })

    it('下線がない敷地権目的土地Tableの行を現在値として取得する', () => {
        const section = SiteRightLandTitleSection.fromRawSectionText(
            rawSectionText,
        )

        expect(section.current).toEqual([
            {
                landSymbol: '１',
                locationAndParcelNumber: '福岡市南区塩原三丁目２００番',
                landCategory: '宅地',
                area: '６３５．７５',
                registrationDate: '平成２年５月１８日',
            },
        ])
    })
})
