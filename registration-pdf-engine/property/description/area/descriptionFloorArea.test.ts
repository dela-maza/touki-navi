import {describe, expect, it} from 'vitest'
import {descriptionFloorArea} from './descriptionFloorArea'

describe('descriptionFloorArea', () => {
    it('階ごとの床面積に平方メートルを付ける', () => {
        const floorArea = '１階 ９６：８８\n２階 ９２：３３'

        expect(descriptionFloorArea(floorArea)).toBe(
            '１階　９６．８８㎡\n２階　９２．３３㎡',
        )
    })
})
