import {describe, expect, it} from 'vitest'
import {TitleSectionType} from '../TitleSectionType'
import {SiteRightTitleSection} from './SiteRightTitleSection'

const rawSectionText = `┏┓
┃表題部（敷地権の表示）┃
┠
┃①土地の符号│②敷地権の種類│③敷地権の割合│原因及びその日付〔登記の日付〕┃
┠
┃１│所有権│７万１８６２分の１６６４│平成３年１月２９日敷地権┃
┃│││〔平成３年２月１４日〕┃
┠
┃_２_│_所有権_│_７万１８６２分の１６６４_│_平成３年１月２９日敷地権_┃
┗┛`

describe('SiteRightTitleSection', () => {
    it('敷地権の表示からTableFrameを生成する', () => {
        const section = SiteRightTitleSection.fromRawSectionText(
            rawSectionText,
        )

        expect(section.titleSectionType).toBe(TitleSectionType.SITE_RIGHT)
        expect(section.tableFrame.rows).toHaveLength(2)
    })

    it('解析結果をJSON文字列へ変換する', () => {
        const section = SiteRightTitleSection.fromRawSectionText(
            rawSectionText,
        )
        const json = JSON.parse(section.toJson())

        expect(json.tableFrame.rows[0].siteRightType).toBe('所有権')
    })

    it('下線がない敷地権Tableの行を現在値として取得する', () => {
        const section = SiteRightTitleSection.fromRawSectionText(
            rawSectionText,
        )

        expect(section.current).toEqual([
            {
                landSymbol: '１',
                siteRightType: '所有権',
                siteRightRatio: '７万１８６２分の１６６４',
                causeAndDate:
                    '平成３年１月２９日敷地権↩' +
                    '〔平成３年２月１４日〕',
            },
        ])
    })
})
