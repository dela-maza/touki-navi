import type { Result } from '../Result'
import { removeSpaces } from '../text/removeSpaces'
import { toHalfWidthDigits } from '../text/convertDigits'
import type { JapaneseEraDate } from './JapaneseEraDate'
import type { JapaneseEraDateError } from './JapaneseEraDateError'

/** 開始日は含み、終了日は含まない。明治は太陽暦導入日の明治6年から扱う。 */
const ERA_PERIODS = {
  明治: { baseYear: 1867, start: 18730101, end: 19120730 },
  大正: { baseYear: 1911, start: 19120730, end: 19261225 },
  昭和: { baseYear: 1925, start: 19261225, end: 19890108 },
  平成: { baseYear: 1988, start: 19890108, end: 20190501 },
  令和: { baseYear: 2018, start: 20190501, end: Infinity },
} as const

/** 和暦の原文を保持しつつ、比較可能な西暦年月日に変換する。 */
export function parseJapaneseEraDate(
  original: string,
): Result<JapaneseEraDate, JapaneseEraDateError> {
  const normalized = toHalfWidthDigits(removeSpaces(original))
  const match = normalized.match(
    /^(明治|大正|昭和|平成|令和)(元|[0-9]+)年([0-9]+)月([0-9]+)日$/,
  )

  if (match === null) {
    return { ok: false, error: { kind: 'invalidFormat', input: original } }
  }

  const era = match[1] as JapaneseEraDate['era']
  const eraYear = match[2] === '元' ? 1 : Number(match[2])
  const month = Number(match[3])
  const day = Number(match[4])

  if (
    !Number.isSafeInteger(eraYear) ||
    eraYear < 1 ||
    !Number.isSafeInteger(month) ||
    !Number.isSafeInteger(day) ||
    month < 1 ||
    month > 12
  ) {
    return { ok: false, error: { kind: 'invalidDate', input: original } }
  }

  if (era === '明治' && eraYear < 6) {
    return { ok: false, error: { kind: 'unsupportedCalendar', input: original } }
  }

  const period = ERA_PERIODS[era]
  const year = period.baseYear + eraYear
  if (!Number.isSafeInteger(year) || day < 1 || day > daysInMonth(year, month)) {
    return { ok: false, error: { kind: 'invalidDate', input: original } }
  }

  const dateKey = year * 10000 + month * 100 + day
  if (dateKey < period.start || dateKey >= period.end) {
    return { ok: false, error: { kind: 'outOfEraRange', input: original } }
  }

  return {
    ok: true,
    value: { original, era, eraYear, year, month, day, dateKey },
  }
}

// 指定した西暦の月が何日まであるかを返す関数
function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
    return leapYear ? 29 : 28
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}
