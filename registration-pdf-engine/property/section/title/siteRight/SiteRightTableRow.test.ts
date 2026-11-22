import {describe, expect, it} from 'vitest'
import {createSiteRightTableRow} from './SiteRightTableRow'

describe('createSiteRightTableRow', () => {
    it('先頭3列の物理改行を削除して1行を生成する', () => {
        expect(createSiteRightTableRow([
            '１↩',
            '所↩有権',
            '７万１８６２分の↩１６６４',
            '平成３年１月２９日敷地権↩〔平成３年２月１４日〕',
        ])).toEqual({
            landSymbol: '１',
            siteRightType: '所有権',
            siteRightRatio: '７万１８６２分の１６６４',
            causeAndDate:
                '平成３年１月２９日敷地権↩〔平成３年２月１４日〕',
        })
    })

    it('4列でなければエラーにする', () => {
        expect(() => createSiteRightTableRow(['１']))
            .toThrow('期待値: 4, 実際値: 1')
    })
})
