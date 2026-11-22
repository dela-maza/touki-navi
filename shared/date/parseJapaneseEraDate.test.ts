import { describe, expect, it } from 'vitest'
import { compareJapaneseEraDates } from './compareJapaneseEraDates'
import { parseJapaneseEraDate } from './parseJapaneseEraDate'

describe('parseJapaneseEraDate', () => {
  it('全角数字を読み、原文を残して比較用の日付を返す', () => {
    expect(parseJapaneseEraDate('平成２５年８月２８日')).toEqual({
      ok: true,
      value: {
        original: '平成２５年８月２８日',
        era: '平成',
        eraYear: 25,
        year: 2013,
        month: 8,
        day: 28,
        dateKey: 20130828,
      },
    })
  })

  it('元年と半角数字を読み、改元日の前後を比較できる', () => {
    const heisei = parseJapaneseEraDate('平成31年4月30日')
    const reiwa = parseJapaneseEraDate('令和元年５月１日')
    expect(heisei.ok).toBe(true)
    expect(reiwa.ok).toBe(true)
    if (!heisei.ok || !reiwa.ok) return

    expect(reiwa.value.dateKey).toBe(20190501)
    expect(compareJapaneseEraDates(heisei.value, reiwa.value)).toBe(-1)
    expect(compareJapaneseEraDates(reiwa.value, heisei.value)).toBe(1)
    expect(compareJapaneseEraDates(reiwa.value, reiwa.value)).toBe(0)
  })

  it.each([
    ['昭和６４年１月７日', 19890107],
    ['平成元年１月８日', 19890108],
    ['大正元年７月３０日', 19120730],
    ['昭和元年１２月２５日', 19261225],
    ['明治６年１月１日', 18730101],
    ['令和２年２月２９日', 20200229],
  ])('%sを有効な日付として読む', (input, dateKey) => {
    const result = parseJapaneseEraDate(input)
    expect(result.ok && result.value.dateKey).toBe(dateKey)
  })

  it.each([
    ['平成元年１月７日', 'outOfEraRange'],
    ['令和元年４月３０日', 'outOfEraRange'],
    ['昭和６４年１月８日', 'outOfEraRange'],
    ['令和６年２月３０日', 'invalidDate'],
    ['令和３年２月２９日', 'invalidDate'],
    ['明治５年１２月２日', 'unsupportedCalendar'],
    ['令和７年３月', 'invalidFormat'],
  ] as const)('%sを%sとして拒否する', (input, kind) => {
    expect(parseJapaneseEraDate(input)).toEqual({
      ok: false,
      error: { kind, input },
    })
  })
})
