import Fraction from 'fraction.js'
import type { Result } from '../Result'
import type { Share, ShareChange } from './Share'
import type { ShareError } from './ShareError'

/** Fraction */
// 分数を計算するためのクラス
// const a = new Fraction(1, 2) // 1/2
// const b = a.add(1, 3)         // 1/2 + 1/3 = 5/6

/** 分子・分母が安全な整数で、分子が０以上、分母が正かを確認する。 */
function isValidShare(share: Share): boolean {
  return (
    Number.isSafeInteger(share.numerator) &&
    share.numerator >= 0 &&
    Number.isSafeInteger(share.denominator) &&
    share.denominator > 0
  )
}

/** 通分時に最小公倍数を求めるため、２つの正の整数の最大公約数を返す。 */
function greatestCommonDivisor(a: bigint, b: bigint): bigint {
  while (b !== 0n) {
    const remainder = a % b
    a = b
    b = remainder
  }
  return a
}

/** ライブラリの分数を Share に戻す。値が安全な整数に収まらなければ overflow。 */
function toShare(fraction: Fraction): Result<Share, ShareError> {
  const numerator = fraction.s * fraction.n
  const denominator = fraction.d
  if (
    numerator > BigInt(Number.MAX_SAFE_INTEGER) ||
    denominator > BigInt(Number.MAX_SAFE_INTEGER)
  ) {
    return { ok: false, error: { kind: 'overflow' } }
  }

  return {
    ok: true,
    value: {
      numerator: Number(numerator),
      denominator: Number(denominator),
    },
  }
}

/**
 * ２つの持分を足し、約分した持分を返す。例：1/2 + 1/3 → 5/6。
 * 所有権全体の 1/1 を超えるかどうかは、呼び出し側で判断する。
 * 不正な分数は invalidShare、結果が安全な整数に収まらなければ overflow。
 */
export function addShares(a: Share, b: Share): Result<Share, ShareError> {
  if (!isValidShare(a) || !isValidShare(b)) {
    return { ok: false, error: { kind: 'invalidShare' } }
  }

  return toShare(new Fraction(a.numerator, a.denominator).add(b.numerator, b.denominator))
}

/**
 * a の持分から b の持分を引き、約分した残りを返す。例：1/2 - 1/3 → 1/6。
 * b が a より大きければ insufficientShare。入力不正・結果の桁あふれも Result で返す。
 */
export function subtractShares(a: Share, b: Share): Result<Share, ShareError> {
  if (!isValidShare(a) || !isValidShare(b)) {
    return { ok: false, error: { kind: 'invalidShare' } }
  }

  const difference = new Fraction(a.numerator, a.denominator)
    .sub(b.numerator, b.denominator)
  if (difference.s < 0n) {
    return { ok: false, error: { kind: 'insufficientShare' } }
  }

  return toShare(difference)
}

/**
 * 複数の持分を足し合わせ、約分した合計を返す。空配列の合計は 0/1。
 * 途中で不正な持分や桁あふれがあれば、そのエラーを返す。
 */
export function sumShares(shares: readonly Share[]): Result<Share, ShareError> {
  let total: Share = { numerator: 0, denominator: 1 }

  for (const share of shares) {
    const result = addShares(total, share)
    if (!result.ok) return result
    total = result.value
  }

  return { ok: true, value: total }
}

/**
 * 分母が異なっても持分の値を比較する。
 * a < b なら -1、等しければ 0、a > b なら 1。不正な分数は invalidShare。
 */
export function compareShares(
  a: Share,
  b: Share,
): Result<-1 | 0 | 1, ShareError> {
  if (!isValidShare(a) || !isValidShare(b)) {
    return { ok: false, error: { kind: 'invalidShare' } }
  }

  const comparison = new Fraction(a.numerator, a.denominator)
    .compare(new Fraction(b.numerator, b.denominator))
  return { ok: true, value: comparison < 0 ? -1 : comparison > 0 ? 1 : 0 }
}

/**
 * 一人の更正前後の持分を比較し、増減の方向と差の絶対値を返す。
 * 例：before=1/2、after=1/3 → decrease、amount=1/6。
 * 変化がなければ unchanged、amount=0/1。複数人は一人ずつ呼び出す。
 * この結果から登記識別情報の通知の有無は判定しない。
 */
export function getShareChange(
  before: Share,
  after: Share,
): Result<ShareChange, ShareError> {
  const comparison = compareShares(before, after)
  if (!comparison.ok) return comparison

  if (comparison.value === 0) {
    return {
      ok: true,
      value: { direction: 'unchanged', amount: { numerator: 0, denominator: 1 } },
    }
  }

  const direction = comparison.value < 0 ? 'increase' : 'decrease'
  const difference = direction === 'increase'
    ? subtractShares(after, before)
    : subtractShares(before, after)
  if (!difference.ok) return difference

  return { ok: true, value: { direction, amount: difference.value } }
}

/**
 * 配列内の分母の最小公倍数を求め、同じ順序で通分した配列を返す。
 * 例：[1/2, 1/3] → [3/6, 2/6]。通分後は約分せず、入力も変更しない。
 * 空配列なら空配列。不正な分数や安全な整数の範囲を超える結果はエラー。
 */
export function toCommonDenominator(
  shares: readonly Share[],
): Result<readonly Share[], ShareError> {
  if (!shares.every(isValidShare)) {
    return { ok: false, error: { kind: 'invalidShare' } }
  }

  let denominator = 1n
  for (const share of shares) {
    const next = BigInt(share.denominator)
    denominator = (denominator / greatestCommonDivisor(denominator, next)) * next
  }

  if (denominator > BigInt(Number.MAX_SAFE_INTEGER)) {
    return { ok: false, error: { kind: 'overflow' } }
  }

  const aligned: Share[] = []
  for (const share of shares) {
    const numerator = BigInt(share.numerator) * (denominator / BigInt(share.denominator))
    if (numerator > BigInt(Number.MAX_SAFE_INTEGER)) {
      return { ok: false, error: { kind: 'overflow' } }
    }
    aligned.push({ numerator: Number(numerator), denominator: Number(denominator) })
  }

  return { ok: true, value: aligned }
}
