import {describe, expect, it} from 'vitest'
import {BuildingTitleSection} from './BuildingTitleSection'

const rawSectionText = `┃ 表 題 部 （主である建物の表示）│調製│平成１８年１２月１１日│不動産番号│０１３１００００３７４７９┃
┠
┃所在図番号│[margin] ┃
┠
┃所 在│福生市大字福生字武蔵野 ２１５７番地３ │[margin] ┃
┠
┃家屋番号 │２１５７番３の２ │[margin] ┃
┠
┃① 種 類│ ② 構 造 │ ③ 床 面 積 ㎡ │ 原因及びその日付〔登記の日付〕 ┃
┠
┃居宅 │木造スレート葺２階建 │ １階 ９６：８８│昭和６０年１０月２５日新築 ┃
┃ │ │ ２階 ９２：３３│③平成１７年３月１９日増築 ┃
┠
┃[margin] │[margin] │[margin] ： │平成１７年法務省令第１８号附則第３条第┃
┃ │ │ ： │２項の規定により移記 ┃
┃ │ │ ： │平成１８年１２月１１日 ┃`

describe('BuildingTitleSection', () => {
    it('建物表題部の各Frameを生成する', () => {
        const section = BuildingTitleSection.fromRawSectionText(
            rawSectionText,
        )

        expect(section.adjustment.value).toBe('平成１８年１２月１１日')
        expect(section.locationMapNumber.value).toBe('[margin]')
        expect(section.location.rows[0].registrationMatter)
            .toBe('福生市大字福生字武蔵野２１５７番地３')
        expect(section.houseNumber.rows[0].registrationMatter)
            .toBe('２１５７番３の２')
        expect(section.tableFrame.rows[0]).toEqual({
            buildingType: '居宅',
            structure: '木造スレート葺２階建',
                    floorArea: '１階 ９６：８８\n２階 ９２：３３',
            causeAndDate:
                '昭和６０年１０月２５日新築↩' +
                '③平成１７年３月１９日増築',
        })
    })

    it('解析結果をJSON文字列へ変換する', () => {
        const section = BuildingTitleSection.fromRawSectionText(
            rawSectionText,
        )
        const json = JSON.parse(section.toJson())

        expect(json.locationMapNumber).toEqual({
            label: '所在図番号',
            value: '[margin]',
        })
        expect(json.tableFrame.rows[0].buildingType).toBe('居宅')
    })

    it('建物Tableの各列から現在値を取得する', () => {
        const section = BuildingTitleSection.fromRawSectionText(
            rawSectionText,
        )

        expect(section.current).toEqual({
            buildingType: '居宅',
            structure: '木造スレート葺２階建',
            floorArea: '１階 ９６：８８\n２階 ９２：３３',
            causeAndDate:
                '平成１７年法務省令第１８号附則第３条第↩' +
                '２項の規定により移記↩' +
                '平成１８年１２月１１日',
        })
    })

    it('建物表題部の現在値を表示用文字列にする', () => {
        const section = BuildingTitleSection.fromRawSectionText(
            rawSectionText,
        )

        expect(section.description).toBe([
            '所　　在　　福生市大字福生字武蔵野２１５７番地３',
            '家屋番号　　２１５７番３の２',
            '種　　類　　居宅',
            '構　　造　　木造スレート葺２階建',
            '床面積　　　１階　９６．８８㎡',
            '　　　　　　２階　９２．３３㎡',
        ].join('\n'))
    })
})
