import { describe, expect, it } from 'vitest'
import { HolderChange } from './HolderChange'
import { findHolderChangeValue } from '../registration/resolveValidHolders'

/** 探索に使う、事項欄を読み取った後の名変モデルを作る。 */
const change = (item: string, address: string | null, name: string | null = null) =>
  new HolderChange(item, address, name, null, {});

describe('findHolderChangeValue', () => {
  it('名前付きの変更を優先し、下線付きの値を飛ばす', () => {
    const changes = [
      change('住所', '熊本市３番地'),
      change('共有者奥秀史の住所', '_熊本市２番地_'),
      change('共有者奥秀史の住所', '熊本市１番地'),
    ]
    expect(findHolderChangeValue(changes, '奥秀史', 'address')).toBe('熊本市１番地')
  })

  it('名前付きがなければ項目名だけで探し、別人の変更は拾わない', () => {
    const changes = [change('共有者奥珠紀の住所', '熊本市２番地'), change('住所', '熊本市１番地')]
    expect(findHolderChangeValue(changes, '奥秀史', 'address')).toBe('熊本市１番地')
    expect(findHolderChangeValue([changes[0]], '奥秀史', 'address')).toBeNull()
  })
})
