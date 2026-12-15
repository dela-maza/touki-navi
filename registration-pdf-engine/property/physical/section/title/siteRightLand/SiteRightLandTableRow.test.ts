import {describe, expect, it} from 'vitest'
import {createSiteRightLandTableRow} from './SiteRightLandTableRow'

describe('createSiteRightLandTableRow', () => {
    it('5つのセルから敷地権目的土地の表示Tableの1行を生成する', () => {
        expect(createSiteRightLandTableRow([
            '１',
            '福岡市南区塩原三丁目↩２００番',
            '宅地',
            '６３５：７５',
            '平成２年５月１８日',
        ])).toEqual({
            landSymbol: '１',
            locationAndParcelNumber: '福岡市南区塩原三丁目２００番',
            landCategory: '宅地',
            area: '６３５．７５',
            registrationDate: '平成２年５月１８日',
        })
    })

    it('5列でなければエラーにする', () => {
        expect(() => createSiteRightLandTableRow(['１']))
            .toThrow('期待値: 5, 実際値: 1')
    })
})
