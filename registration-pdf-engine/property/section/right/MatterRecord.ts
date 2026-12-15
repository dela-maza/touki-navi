// 項目名は行頭から2文字以上、直後の全角空白は1文字。
// 「↩＋全角空白1文字」で始まる後続行は同じ項目の値に含める。
// (?:...) はグループ化するが、結果には取り出さない

// 原因　昭和５４年１０月５日売買
// 共有者　熊本市大江四丁目１０番１号
// 　持分８８０００分の４９２０
// 　有　限　会　社　幸　林
const LABELED_ITEM_PATTERN =
  /(?:^|↩)(?<label>[^ 　↩]{2,})　(?<value>[^↩]*(?:↩　[^↩]+)*)/g;

// 値が次の行から始まる、個人・法人を表す項目を拾う。
// 今後、登記記録で人格を表す同じ書式の項目が見つかれば追加する。
// _債務者_ 下線記号も含める
const STANDALONE_PARTY_PATTERN =
  /(?:^|↩)(?<label>(?<underline>_?)(?:所有者|共有者|債務者|連帯債務者|抵当権者)\k<underline>)(?<value>(?:↩　[^↩]+)+)/g;

/** 登記事項欄の原文と、項目名ごとに切り分けた値を保持する。 */
export class MatterRecord {
  /** 原文、項目名から値を引くレコード、切り分けられなかった文字列を保持する。 */
  private constructor(
    readonly originalText: string,
    readonly records: Readonly<Record<string, string | undefined>>,
    readonly remainingText: string,
  ) {}

  /** 登記事項欄の原文を項目名と値に分け、MatterRecord を作る。 */
  static fromText(originalText: string): MatterRecord {
    const { items, remainingText } =
      MatterRecord.extractLabeledItems(originalText);
    const records = Object.fromEntries(
      items.map(({ label, value }) => [label, value]),
    );

    return new MatterRecord(originalText, records, remainingText);
  }

  /** 全角空白と ↩ で整形されたセルから項目名と値を読み取り、一致しなかった文字列を残す。 */
  private static extractLabeledItems(text: string) {
    const labeledItems = [...text.matchAll(LABELED_ITEM_PATTERN)].map(
      (match) => {
        const { label, value } = match.groups!;
        return { label, value, index: match.index };
      },
    );

    // マッチした文字列を削除して残りの文字列を取得する。先頭の改行は削除する。
    const remainingAfterLabels =
      labeledItems.length === 0
        ? text
        : text.replace(LABELED_ITEM_PATTERN, "").replace(/^↩/, "");

    // たとえば「共有者↩　熊本市…」は、項目名の直後が全角空白ではなく
    // 改行なので LABELED_ITEM_PATTERN では拾えない。
    // 対象の項目はここで拾い直し、字下げされた後続行を値にする。

    // 共有者
    // 　熊本県八代市古閑中町７０８番地２６
    // 　持分１７６０００分の２４６５
    // 　奥　秀　史
    // 　熊本県八代市古閑中町７０８番地２６
    // 　１７６０００分の２４６５
    // 　奥　珠　紀

    const standaloneParties = [...text.matchAll(STANDALONE_PARTY_PATTERN)].map(
      (match) => {
        const { label, value } = match.groups!;
        return { label, value: value.replace(/^↩　/, ""), index: match.index };
      },
    );

    // 二種類の項目を、原文に現れた順序へ戻す。
    const items = [...labeledItems, ...standaloneParties].sort(
      (left, right) => left.index - right.index,
    );

    return {
      items,
      remainingText:
        standaloneParties.length === 0
          ? remainingAfterLabels
          : remainingAfterLabels
              .replace(STANDALONE_PARTY_PATTERN, "")
              .replace(/^↩/, ""),
    };
  }
}
