import { describe, expect, it } from 'vitest'
import { createRegisteredHolder } from './createRegisteredHolder'

describe('createRegisteredHolder', () => {
  it('共有法人の名称に続く会社法人等番号を分ける', () => {
    const holders = createRegisteredHolder(
      '福岡市西区大字羽根戸５９番１↩　持分８分の１↩　株　式　会　社　Ｅ　Ｉ　Ｓ　Ｈ　Ｉ　Ｎ↩　会社法人等番号　２９００－０１－０６３１↩　８９',
    )
    expect(holders?.[0]).toMatchObject({
      kind: 'corporate',
      name: '株式会社ＥＩＳＨＩＮ',
      address: '福岡市西区大字羽根戸５９番１',
      companyCorporateNumber: '２９０００１０６３１８９',
      share: { value: { numerator: 1, denominator: 8 } },
    })
  })

  it('法人の末尾にある取扱店を名称から分ける', () => {
    const holders = createRegisteredHolder(
      '福岡市中央区天神二丁目１３番１↩ 号↩ 株 式 会 社 福 岡 銀 行↩ （取扱店 野方支店）',
    )
    expect(holders?.[0]).toMatchObject({
      kind: 'corporate',
      name: '株式会社福岡銀行',
      address: '福岡市中央区天神二丁目１３番１号',
      handlingBranch: '野方支店',
      share: null,
    })
  })

  it('共有者の値から二人の登記名義人を作る', () => {
    const holders = createRegisteredHolder(
      '熊本県八代市古閑中町７０８番地２６↩　持分１７６０００分の２４６５↩　奥　秀　史↩　熊本県八代市古閑中町７０８番地２６↩　１７６０００分の２４６５↩　奥　珠　紀',
    )
    expect(holders).toHaveLength(2)
    expect(holders?.map(({ name, address, share, kind }) => ({ name, address, share, kind }))).toEqual([
      {
        name: '奥秀史', address: '熊本県八代市古閑中町７０８番地２６', kind: 'individual',
        share: { originalText: '　持分１７６０００分の２４６５', value: { numerator: 2465, denominator: 176000 } },
      },
      {
        name: '奥珠紀', address: '熊本県八代市古閑中町７０８番地２６', kind: 'individual',
        share: { originalText: '　１７６０００分の２４６５', value: { numerator: 2465, denominator: 176000 } },
      },
    ])
    expect(holders?.[0].id).not.toBe(holders?.[1].id)
  })

  it('法人種別から法人を判定し、下線は残す', () => {
    const holders = createRegisteredHolder('東京都新宿区西新宿一丁目２６番１↩　号↩　株　式　会　社　安　田')
    expect(holders?.[0]).toMatchObject({
      kind: 'corporate', name: '株式会社安田',
      address: '東京都新宿区西新宿一丁目２６番１号',
      share: null, companyCorporateNumber: null,
    })
    expect(createRegisteredHolder('_熊本市１番地_↩　奥　秀　史')?.[0].address).toBe('_熊本市１番地_')
  })

  it('分割できない値は採用しない', () => {
    expect(createRegisteredHolder('住所だけ')).toBeNull()
  })

  it('住所と持分が物理改行をまたいでも値にできる', () => {
    const holders = createRegisteredHolder(
      '熊本県球磨郡五木村甲３５７２番地の↩　２↩　持分１７６↩　０００分の２４↩　６５↩　田　山　淳　士',
    )
    expect(holders?.[0]).toMatchObject({
      address: '熊本県球磨郡五木村甲３５７２番地の２',
      name: '田山淳士',
      share: { value: { numerator: 2465, denominator: 176000 } },
    })
  })
})
