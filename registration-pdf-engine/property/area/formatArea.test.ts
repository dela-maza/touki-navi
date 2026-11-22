import {describe, expect, it} from 'vitest'
import {formatArea} from './formatArea'

describe('formatArea', () => {
    it('デフォルトでは単位を付加しない', () => {
        expect(formatArea('１４．８５')).toBe('１４．８５')
    })

    it('指定された場合は平方メートルの単位を付加する', () => {
        expect(formatArea('１４．８５', {
            includeUnit: true,
        })).toBe('１４．８５㎡')
    })
})
