import { describe, expect, it } from 'vitest'
import { toHalfWidthDigits } from './convertDigits'

describe('toHalfWidthDigits', () => {
  it('全角数字だけを変換し、日本語や全角英字は保持する', () => {
    expect(toHalfWidthDigits('令和７年１１月・カタカナＡ１'))
      .toBe('令和7年11月・カタカナＡ1')
  })
})
