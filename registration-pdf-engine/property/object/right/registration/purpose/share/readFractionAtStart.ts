import { ShareFraction } from "../../../../../../../shared/share/ShareFraction";

const SHARE_FRACTION_PATTERN = /^(?<fraction>[０-９]+分の[０-９]+)/u;

/** 先頭の分数を読み、分数と残りを返す。有効な分数がなければ null。 */
export function readFractionAtStart(text: string): {
  readonly fraction: ShareFraction;
  readonly remainingText: string;
} | null {
  const match = SHARE_FRACTION_PATTERN.exec(text);
  if (!match?.groups) return null;

  const fraction = ShareFraction.fromText(match.groups.fraction);
  if (fraction === null) return null;

  return { fraction, remainingText: text.slice(match[0].length) };
}
