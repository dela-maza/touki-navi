/** [権利者その他の事項]から切り出した項目。値には字下げされた物理行を含める。 */
export type ExtractedLabeledItem = {
  readonly label: string; // 項目名（行頭から2文字以上、直後の空白は1文字）
  readonly value: string; // 項目値（「↩＋空白1文字」で始まる後続行は同じ項目の値に含める）
};

/** [権利者その他の事項]から切り出した項目の配列と、マッチしなかった残りの文字列。 */
export type LabeledItemExtraction = {
  readonly items: readonly ExtractedLabeledItem[];
  readonly remainingText: string;
};

// 項目名は行頭から2文字以上、直後の空白は1文字。
// 「↩＋空白1文字」で始まる後続行は同じ項目の値に含める。
// (?:...) はグループ化するが、結果には取り出さない
const LABELED_ITEM_PATTERN =
  /(?:^|↩)([^ \u3000↩\r\n]{2,})[ \u3000]([^↩\r\n]*(?:↩[ \u3000][^↩\r\n]+)*)/g;

// 値が次の行から始まる所有者・共有者だけを、残りの文字列から拾う。
const STANDALONE_HOLDER_PATTERN =
  /(?:^|↩)(所有者|共有者)((?:↩[ \u3000][^↩\r\n]+)+)/g;

/** 既知の書式で項目を切り出し、マッチしなかった原文を残す。 */
export function extractLabeledItems(text: string): LabeledItemExtraction {
  const labeledItems = [...text.matchAll(LABELED_ITEM_PATTERN)].map(
    (match) => ({
      label: match[1],
      value: match[2],
      index: match.index,
    })
  );

  // マッチした文字列を削除して残りの文字列を取得する。先頭の改行は削除する。
  const remainingAfterLabels =
    labeledItems.length === 0
      ? text
      : text.replace(LABELED_ITEM_PATTERN, "").replace(/^↩/, "");

  // 値が次の行から始まる所有者・共有者も拾い、原文中の位置を記録する。
  const standaloneHolders = [
    ...text.matchAll(STANDALONE_HOLDER_PATTERN),
  ].map((match) => ({
    label: match[1],
    value: match[2].replace(/^↩[ \u3000]/, ""),
    index: match.index,
  }));

  // 二種類の項目を、原文に現れた順序へ戻す。
  const items = [...labeledItems, ...standaloneHolders]
    .sort((left, right) => left.index - right.index)
    .map(({ label, value }) => ({ label, value }));

  return {
    items,
    remainingText:
      standaloneHolders.length === 0
        ? remainingAfterLabels
        : remainingAfterLabels
            .replace(STANDALONE_HOLDER_PATTERN, "")
            .replace(/^↩/, ""),
  };
}
