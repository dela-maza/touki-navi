import {describe, expect, test} from 'vitest'
import {WholeBuildingTitleSection} from './WholeBuildingTitleSection'

const rawSectionText = `┃専有部分の家屋番号│２００－２０１～２００－２０６┃
┠
┃表題部（一棟の建物の表示）│調製│平成１０年６月１５日│所在図番号│[margin]┃
┠
┃所在│福岡市南区塩原三丁目２００番地│[margin]┃
┠
┃建物の名称│ロマネスク大橋第２Ａ棟│[margin]┃
┠
┃①構造│②床面積㎡│原因及びその日付〔登記の日付〕┃
┠
┃鉄筋コンクリート造コンクリート屋根６階建│１階 ３６：４１│[margin]┃
┃│２階 １３３：２０│┃
┠
┃[margin]│[margin]：│平成１０年６月１５日移記┃
┗`

describe('WholeBuildingTitleSection', () => {
    test('一棟の建物に名称の行がない場合はnullにする', () => {
        const withoutBuildingName = rawSectionText.replace(
            '┃建物の名称│ロマネスク大橋第２Ａ棟│[margin]┃\n┠\n',
            '',
        )
        const section = WholeBuildingTitleSection.fromRawSectionText(
            withoutBuildingName,
        )

        expect(section.buildingName).toBeNull()
        expect(section.current.structure).toBe(
            '鉄筋コンクリート造コンクリート屋根６階建',
        )
    })

    test('一棟の建物Tableの各列から現在値を取得する', () => {
        const section = WholeBuildingTitleSection.fromRawSectionText(
            rawSectionText,
        )

        expect(section.current).toEqual({
            structure: '鉄筋コンクリート造コンクリート屋根６階建',
            floorArea: '１階 ３６：４１\n２階 １３３：２０',
            causeAndDate: '平成１０年６月１５日移記',
        })
    })
})
