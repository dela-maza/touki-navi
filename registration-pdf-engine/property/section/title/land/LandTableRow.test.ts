import {describe, expect, it} from 'vitest'
import {createLandTableRow} from './LandTableRow'

describe('createLandTableRow', () => {
    it('原因日付以外の物理改行を削除する', () => {
        expect(createLandTableRow([
            '３５５↩番２２',
            '宅↩地',
            '１４↩：８５',
            '分筆↩登記日',
        ])).toEqual({
            parcelNumber: '３５５番２２',
            landCategory: '宅地',
            area: '１４．８５',
            causeAndDate: '分筆↩登記日',
        })
    })
})
