import {describe, expect, it} from 'vitest'
import {detectPropertySectionType} from './detectPropertySectionType'
import {SectionType} from './SectionType'

describe('detectPropertySectionType', () => {
    it('表題部を判定する', () => {
        expect(detectPropertySectionType('┃ 表 題 部 （土地の表示）'))
            .toBe(SectionType.TITLE)
    })

    it('所有者を判定する', () => {
        expect(detectPropertySectionType(
            '┃ 所 有 者 │東京都渋谷区神宮前六丁目１２番１８号┃',
        )).toBe(SectionType.OWNER)
    })

    it('権利部甲区を判定する', () => {
        expect(detectPropertySectionType('┃ 権 利 部 （ 甲 区 ）'))
            .toBe(SectionType.KOU_RIGHT)
    })

    it('全角空白を除いて権利部乙区を判定する', () => {
        expect(detectPropertySectionType('┃権　利　部　（　乙　区　）'))
            .toBe(SectionType.OTSU_RIGHT)
    })

    it('共同担保目録を判定する', () => {
        expect(detectPropertySectionType('┃ 共 同 担 保 目 録'))
            .toBe(SectionType.JOINT_COLLATERAL)
    })

    it('該当する種別がなければエラーにする', () => {
        expect(() => detectPropertySectionType('未知のセクション'))
            .toThrow('不動産登記のSection種別を判定できません。')
    })
})
