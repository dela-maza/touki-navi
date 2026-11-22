/** 分子・分母で表す持分。分母は正、分子は０以上とする。 */
export type Share = {
  readonly numerator: number
  readonly denominator: number
}

/** 計算用の値と、登記簿に記載された元の表記を区別して保持する。 */
export type RegisteredShare = {
  readonly originalText: string
  readonly value: Share
}

/** 一人分の持分の増減。amount は常に０以上。 */
export type ShareChange = {
  readonly direction: 'increase' | 'decrease' | 'unchanged'
  readonly amount: Share
}
