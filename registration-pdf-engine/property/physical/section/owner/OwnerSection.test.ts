import {describe, expect, it} from 'vitest'
import {SectionType} from '../SectionType'
import {OwnerSection} from './OwnerSection'

describe('OwnerSection', () => {
    it('所有者をFixFrameとして取得する', () => {
        const rawSectionText = `┏┓
┃所有者│東京都渋谷区神宮前六丁目１２番１８号地産トーカン株式会社┃
┗┛`

        const section = OwnerSection.fromRawSectionText(rawSectionText)

        expect(section.sectionType).toBe(SectionType.OWNER)
        expect(section.owner).toEqual({
            label: '所有者',
            value: '東京都渋谷区神宮前六丁目１２番１８号地産トーカン株式会社',
        })
    })

    it('複数の物理行にまたがる所有者を一つの値へまとめる', () => {
        const rawSectionText = `┏┓
┃所有者│東京都渋谷区神宮前六丁目１２番１８号┃
┃│地産トーカン株式会社┃
┗┛`

        const section = OwnerSection.fromRawSectionText(rawSectionText)

        expect(section.owner.value).toBe(
            '東京都渋谷区神宮前六丁目１２番１８号' +
            '地産トーカン株式会社',
        )
    })

    it('解析結果をJSON文字列へ変換する', () => {
        const rawSectionText = `┃所有者│地産トーカン株式会社┃`
        const section = OwnerSection.fromRawSectionText(rawSectionText)
        const json = JSON.parse(section.toJson())

        expect(json.owner).toEqual({
            label: '所有者',
            value: '地産トーカン株式会社',
        })
    })
})
