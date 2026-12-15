import {describe, expect, it} from 'vitest'
import {TitleSectionType} from './TitleSectionType'
import {BuildingTitleSection} from './building/BuildingTitleSection'
import {createTitleSection} from './createTitleSection'
import {
    ExclusivePartTitleSection,
} from './exclusivePart/ExclusivePartTitleSection'
import {LandTitleSection} from './land/LandTitleSection'
import {
    SiteRightLandTitleSection,
} from './siteRightLand/SiteRightLandTitleSection'
import {SiteRightTitleSection} from './siteRight/SiteRightTitleSection'

const landRawSectionText = `┃表題部（土地の表示）│調製│平成１８年１２月１１日│不動産番号│０１３１００００９６２３０┃
┠
┃地図番号│Ｌ２３－２│筆界特定│┃
┠
┃所在│あきる野市雨間字長者久保│┃
┠
┃①地番│②地目│③地積㎡│原因及びその日付〔登記の日付〕┃
┠
┃３５５番２２│宅地│１４：８５│３５５番６から分筆┃
┗`

const buildingRawSectionText = `┃表題部（主である建物の表示）│調製│平成１８年１２月１１日│不動産番号│０１３１００００３７４７９┃
┠
┃所在図番号│[margin]┃
┠
┃所在│福生市大字福生字武蔵野２１５７番地３│[margin]┃
┠
┃家屋番号│２１５７番３の２│[margin]┃
┠
┃①種類│②構造│③床面積㎡│原因及びその日付〔登記の日付〕┃
┠
┃居宅│木造スレート葺２階建│１階９６：８８│昭和６０年１０月２５日新築┃`

const siteRightLandRawSectionText = `┃表題部（敷地権の目的である土地の表示）┃
┠
┃①土地の符号│②所在及び地番│③地目│④地積㎡│登記の日付┃
┠
┃１│福岡市南区塩原三丁目２００番│宅地│６３５：７５│平成２年５月１８日┃
┗`

const exclusivePartRawSectionText = `┃表題部（専有部分の建物の表示）│不動産番号│２９０４００１１０５５２１┃
┠
┃家屋番号│諏訪野町２５３６番１の５０７│[margin]┃
┠
┃建物の名称│５０７│[margin]┃
┠
┃①種類│②構造│③床面積㎡│原因及びその日付〔登記の日付〕┃
┠
┃居宅│鉄骨鉄筋コンクリート造１階建│５階部分２０：７３│平成４年６月１５日┃
┗`

const siteRightRawSectionText = `┃表題部（敷地権の表示）┃
┠
┃①土地の符号│②敷地権の種類│③敷地権の割合│原因及びその日付〔登記の日付〕┃
┠
┃１│所有権│７万１８６２分の１６６４│平成３年１月２９日敷地権┃
┗`

describe('createTitleSection', () => {
    it('土地の表示からLandTitleSectionを生成する', () => {
        const section = createTitleSection(landRawSectionText)

        expect(section).toBeInstanceOf(LandTitleSection)
        expect(section.titleSectionType).toBe(TitleSectionType.LAND)
    })

    it('建物の表示からBuildingTitleSectionを生成する', () => {
        const section = createTitleSection(buildingRawSectionText)

        expect(section).toBeInstanceOf(BuildingTitleSection)
        expect(section.titleSectionType).toBe(TitleSectionType.BUILDING)
    })

    it('敷地権目的土地の表示から対応するSectionを生成する', () => {
        const section = createTitleSection(siteRightLandRawSectionText)

        expect(section).toBeInstanceOf(SiteRightLandTitleSection)
        expect(section.titleSectionType)
            .toBe(TitleSectionType.SITE_RIGHT_LAND)
    })

    it('専有部分の建物の表示から対応するSectionを生成する', () => {
        const section = createTitleSection(exclusivePartRawSectionText)

        expect(section).toBeInstanceOf(ExclusivePartTitleSection)
        expect(section.titleSectionType)
            .toBe(TitleSectionType.EXCLUSIVE_PART)
    })

    it('敷地権の表示から対応するSectionを生成する', () => {
        const section = createTitleSection(siteRightRawSectionText)

        expect(section).toBeInstanceOf(SiteRightTitleSection)
        expect(section.titleSectionType).toBe(TitleSectionType.SITE_RIGHT)
    })

})
