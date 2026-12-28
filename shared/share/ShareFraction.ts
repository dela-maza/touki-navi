import { toHalfWidthDigits } from "../text/convertDigits";
import { removeSpacesAndLineBreaks } from "../text/removeSpaces";
import type { Share } from "./Share";

/** 分数の原文と、計算用の分子・分母を保持する。 */
export class ShareFraction {
  /** 読み取り済みの原文と分数を保持する。 */
  private constructor(
    readonly originalText: string,
    readonly value: Share,
  ) {}

  /** 分数表記を読み取り、原文と分子・分母を保持する。読めなければ null。 */
  static fromText(originalText: string): ShareFraction | null {
    //持分 ３分の１" と "３分の１"に対応
    const text = removeSpacesAndLineBreaks(originalText);
    const pattern =
      /^(?:持分)?(?<denominator>[０-９]+)分の(?<numerator>[０-９]+)$/;
    const match = pattern.exec(text);
    if (!match?.groups) return null;

    const denominator = Number(toHalfWidthDigits(match.groups.denominator));
    const numerator = Number(toHalfWidthDigits(match.groups.numerator));
    if (!Number.isSafeInteger(denominator) || denominator <= 0) return null;
    if (!Number.isSafeInteger(numerator) || numerator < 0) return null;

    const value = { numerator, denominator };
    return new ShareFraction(originalText, value);
  }
}
