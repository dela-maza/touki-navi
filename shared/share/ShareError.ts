/**
 * invalidShare: 分子・分母が不正。
 * insufficientShare: 引く持分が元の持分より大きい。
 * overflow: 結果を JavaScript の安全な整数で表せない。
 */
export type ShareError = {
  readonly kind: 'invalidShare' | 'insufficientShare' | 'overflow'
}
