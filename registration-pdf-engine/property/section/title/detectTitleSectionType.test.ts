import {describe, expect, it} from 'vitest'
import {detectTitleSectionType} from './detectTitleSectionType'
import {TitleSectionType} from './TitleSectionType'

describe('detectTitleSectionType', () => {
    it.each([
        ['表 題 部 （ 土 地 の 表 示 ）', TitleSectionType.LAND],
        ['表題部（建物の表示）', TitleSectionType.BUILDING],
        ['表題部（一棟の建物の表示）', TitleSectionType.WHOLE_BUILDING],
        ['表題部（敷地権の表示）', TitleSectionType.SITE_RIGHT],
        [
            '表題部（敷地権の目的である土地の表示）',
            TitleSectionType.SITE_RIGHT_LAND,
        ],
        [
            '表題部（専有部分の建物の表示）',
            TitleSectionType.EXCLUSIVE_PART,
        ],
    ])('%sを判定する', (rawSectionText, expected) => {
        expect(detectTitleSectionType(rawSectionText)).toBe(expected)
    })

    it('該当する種別がなければエラーにする', () => {
        expect(() => detectTitleSectionType('表題部（未知）'))
            .toThrow('表題部の種別を判定できません。')
    })
})
