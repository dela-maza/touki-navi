import { describe, expect, it } from 'vitest'
import {
  addShares,
  compareShares,
  getShareChange,
  subtractShares,
  sumShares,
  toCommonDenominator,
} from './shareMath'

describe('持分計算', () => {
  it('加減算と合計を正確に計算し、結果を約分する', () => {
    const half = { numerator: 1, denominator: 2 }
    const third = { numerator: 1, denominator: 3 }

    expect(addShares(half, third)).toEqual({
      ok: true,
      value: { numerator: 5, denominator: 6 },
    })
    expect(subtractShares(half, third)).toEqual({
      ok: true,
      value: { numerator: 1, denominator: 6 },
    })
    expect(sumShares([half, third])).toEqual({
      ok: true,
      value: { numerator: 5, denominator: 6 },
    })
    expect(sumShares([])).toEqual({
      ok: true,
      value: { numerator: 0, denominator: 1 },
    })
    expect(half).toEqual({ numerator: 1, denominator: 2 })
  })

  it('更正前後の一人分の増減を返す', () => {
    const half = { numerator: 1, denominator: 2 }
    const third = { numerator: 1, denominator: 3 }
    const twoThirds = { numerator: 2, denominator: 3 }

    expect(getShareChange(half, third)).toEqual({
      ok: true,
      value: { direction: 'decrease', amount: { numerator: 1, denominator: 6 } },
    })
    expect(getShareChange(half, twoThirds)).toEqual({
      ok: true,
      value: { direction: 'increase', amount: { numerator: 1, denominator: 6 } },
    })
    expect(getShareChange(half, { numerator: 2, denominator: 4 })).toEqual({
      ok: true,
      value: { direction: 'unchanged', amount: { numerator: 0, denominator: 1 } },
    })
    expect(compareShares(half, twoThirds)).toEqual({ ok: true, value: -1 })
  })

  it('最小公倍数で通分し、元の持分は変更しない', () => {
    const shares = [
      { numerator: 1, denominator: 2 },
      { numerator: 1, denominator: 3 },
      { numerator: 2, denominator: 4 },
    ]

    expect(toCommonDenominator(shares)).toEqual({
      ok: true,
      value: [
        { numerator: 6, denominator: 12 },
        { numerator: 4, denominator: 12 },
        { numerator: 6, denominator: 12 },
      ],
    })
    expect(shares[0].denominator).toBe(2)
    expect(toCommonDenominator([])).toEqual({ ok: true, value: [] })
  })

  it('持分不足・不正な分数・安全な整数の範囲外を区別する', () => {
    expect(subtractShares({ numerator: 1, denominator: 3 }, { numerator: 1, denominator: 2 }))
      .toEqual({ ok: false, error: { kind: 'insufficientShare' } })
    expect(addShares({ numerator: 1, denominator: 0 }, { numerator: 1, denominator: 2 }))
      .toEqual({ ok: false, error: { kind: 'invalidShare' } })
    expect(toCommonDenominator([
      { numerator: 1, denominator: Number.MAX_SAFE_INTEGER },
      { numerator: 1, denominator: 2 },
    ])).toEqual({ ok: false, error: { kind: 'overflow' } })
  })
})
