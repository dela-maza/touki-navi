import {describe, expect, it} from 'vitest'
import {TitleSectionType} from '../TitleSectionType'
import {ExclusivePartTitleSection} from './ExclusivePartTitleSection'

const rawSectionText = `┏┓
┃表題部（専有部分の建物の表示）│不動産番号│２９０４００１１０５５２１┃
┠
┃家屋番号│諏訪野町２５３６番１の５０７│[margin]┃
┠
┃建物の名称│５０７│[margin]┃
┠
┃①種類│②構造│③床面積㎡│原因及びその日付〔登記の日付〕┃
┠
┃居宅│鉄骨鉄筋コンクリート造１│５階部分２０：７３│平成４年６月１５日┃
┃│階建│：│〔平成４年７月１５日〕┃
┃││：│原因日付を平成４年６月１５日新築と更正┃
┃││：│〔平成５年２月２２日〕┃
┗┛`

describe('ExclusivePartTitleSection', () => {
    it('専有部分の建物の表示にある各Frameを生成する', () => {
        const section = ExclusivePartTitleSection.fromRawSectionText(
            rawSectionText,
        )

        expect(section.titleSectionType)
            .toBe(TitleSectionType.EXCLUSIVE_PART)
        expect(section.houseNumber.rows[0].registrationMatter)
            .toBe('諏訪野町２５３６番１の５０７')
        expect(section.buildingName?.rows[0].registrationMatter)
            .toBe('５０７')
        expect(section.tableFrame.rows[0]).toEqual({
            buildingType: '居宅',
            structure: '鉄骨鉄筋コンクリート造１階建',
            floorArea: '５階部分２０：７３',
            causeAndDate:
                '平成４年６月１５日↩' +
                '〔平成４年７月１５日〕↩' +
                '原因日付を平成４年６月１５日新築と更正↩' +
                '〔平成５年２月２２日〕',
        })
    })

    it('建物の名称欄がない場合はnullにする', () => {
        const section = ExclusivePartTitleSection.fromRawSectionText(
            rawSectionText.replace('┃建物の名称│５０７│[margin]┃\n┠\n', ''),
        )
        expect(section.buildingName).toBeNull()
    })

    it('解析結果をJSON文字列へ変換する', () => {
        const section = ExclusivePartTitleSection.fromRawSectionText(
            rawSectionText,
        )
        const json = JSON.parse(section.toJson())

        expect(json.houseNumber.rows[0].registrationMatter)
            .toBe('諏訪野町２５３６番１の５０７')
        expect(json.tableFrame.rows[0].buildingType).toBe('居宅')
    })

    it('専有部分の建物Tableの各列から現在値を取得する', () => {
        const section = ExclusivePartTitleSection.fromRawSectionText(
            rawSectionText,
        )

        expect(section.current).toEqual({
            buildingType: '居宅',
            structure: '鉄骨鉄筋コンクリート造１階建',
            floorArea: '５階部分２０：７３',
            causeAndDate:
                '平成４年６月１５日↩' +
                '〔平成４年７月１５日〕↩' +
                '原因日付を平成４年６月１５日新築と更正↩' +
                '〔平成５年２月２２日〕',
        })
    })
})
