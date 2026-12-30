const SHARE_QUALIFIER_PATTERN = /^(?:全部|一部)/u;

/** 「持分」の直後にある「全部」または「一部」を照合用の文字列から取り除く。 */
export function removeShareQualifierAtStart(text: string): string {
  return text.replace(SHARE_QUALIFIER_PATTERN, "");
}
