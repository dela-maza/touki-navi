import {describe, expect, it} from 'vitest'
import {LandTitleSection} from './LandTitleSection'

const rawSectionText = `┃表題部（土地の表示）│調製│平成１８年１２月１１日│不動産番号│０１３１００００９６２３０┃
┠
┃地図番号│Ｌ２３－２│筆界特定│┃
┠
┃所在│あきる野市雨間字長者久保│┃
┠
┃①地番│②地目│③地積㎡│原因及びその日付〔登記の日付〕┃
┠
┃３５５番２２│宅地│１４：８５│３５５番６から分筆┃
┃││：│〔昭和４７年６月１６日〕┃
┗`

describe('LandTitleSection', () => {
    it('土地表題部の各Frameを生成する', () => {
        const section = LandTitleSection.fromRawSectionText(rawSectionText)

        expect(section.adjustment.value).toBe('平成１８年１２月１１日')
        expect(section.mapNumber.value).toBe('Ｌ２３－２')
        expect(section.boundaryIdentification.value).toBe('')
        expect(section.location.rows[0].registrationMatter)
            .toBe('あきる野市雨間字長者久保')
        expect(section.tableFrame.rows[0]).toEqual({
            parcelNumber: '３５５番２２',
            landCategory: '宅地',
            area: '１４．８５',
            causeAndDate:
                '３５５番６から分筆↩〔昭和４７年６月１６日〕',
        })
    })

    it('解析結果をJSON文字列へ変換する', () => {
        const section = LandTitleSection.fromRawSectionText(rawSectionText)
        const json = JSON.parse(section.toJson())

        expect(json.adjustment).toEqual({
            label: '調製',
            value: '平成１８年１２月１１日',
        })
        expect(json.tableFrame.rows[0].parcelNumber).toBe('３５５番２２')
    })

    it('土地Tableの各列から現在値を取得する', () => {
        const currentRawSectionText = `┃表題部（土地の表示）│調製│平成１８年１２月１１日│不動産番号│０１３１０００００９６２１２┃
┠
┃地図番号│Ｌ２３－２│筆界特定│[margin]┃
┠
┃所在│あきる野市雨間字長者久保│[margin]┃
┠
┃①地番│②地目│③地積㎡│原因及びその日付〔登記の日付〕┃
┠
┃３５５番１│畑│１７５５：│[margin]┃
┠
┃[margin]│[margin]│３：１６│分筆┃
┠
┃[margin]│公衆用道路│[margin]：│地目変更┃
┠
┃[margin]│[margin]│[margin]：│平成１８年１２月１１日移記┃
┗`
        const section = LandTitleSection.fromRawSectionText(
            currentRawSectionText,
        )

        expect(section.current).toEqual({
            parcelNumber: '３５５番１',
            landCategory: '公衆用道路',
            area: '３．１６',
            causeAndDate: '平成１８年１２月１１日移記',
        })
        expect(section.description).toBe(
            '所在　　　あきる野市雨間字長者久保\n' +
            '地番　　　３５５番１\n' +
            '地目　　　公衆用道路\n' +
            '地積　　　３．１６㎡',
        )
    })
})
