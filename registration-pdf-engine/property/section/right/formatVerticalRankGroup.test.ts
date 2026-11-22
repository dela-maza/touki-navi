import {describe, expect, test} from 'vitest'
import {formatVerticalRankGroup} from './formatVerticalRankGroup'

describe('formatVerticalRankGroup', () => {
    test('縦向き括弧内の物理改行と括弧自体の下線を除去する', () => {
        expect(formatVerticalRankGroup(
            '_１_↩_〈_↩_４_↩_〉_',
        )).toBe('_１_↩〈_４_〉')
    })

    test('縦向き括弧がない順位番号は変更しない', () => {
        expect(formatVerticalRankGroup('_４_')).toBe('_４_')
    })
})
