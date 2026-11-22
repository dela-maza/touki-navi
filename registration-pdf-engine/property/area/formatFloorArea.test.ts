import {describe, expect, it} from 'vitest'
import {formatFloorArea} from './formatFloorArea'

describe('formatFloorArea', () => {
    it('階ごとの物理改行を論理改行へ変換する', () => {
        expect(
            formatFloorArea('１階 ９６：８８↩２階 ９２：３３'),
        ).toBe('１階 ９６：８８\n２階 ９２：３３')
    })
})
