import type { ExtractedLabeledItem } from "./extractLabeledItems";
import { splitAddressThenName, splitNameThenAddress } from "./splitNameAndAddress";

/**
 * 一人分の住所・持分・氏名を切り出した結果。
 * この段階では整形しない。↩（物理改行）・行頭の空白・氏名内の空白をそのまま残す。
 */
export type PersonText = {
  readonly addressRaw: string;
  readonly shareRaw: string | null;
  readonly nameRaw: string;
};

export type SplitPersonTextsResult = {
  readonly persons: readonly PersonText[];
  /** 分け方を確定できなかった場合は、元の項目値を丸ごと入れる。 */
  readonly unresolvedText: readonly string[];
};

// 「持分１７６０００分の２４６５」と、2人目以降の「１７６０００分の２４６５」を探す。
// 数字や「分の」が「↩＋空白」で次行に続く場合も、一つの持分として拾う。
// 行の途中にある分数を誤って拾わないよう、物理行の先頭から末尾までに限定する。
// 持分の前後の ↩ は区切りとして取り除き、(...) 内の持分だけを配列に残す。
// (?:...) はグループ化だけを行い、余計な配列要素を増やさない。
const SHARE_PATTERN =
  /(?:^|↩)([ \u3000]*(?:持分)?[０-９]+(?:↩[ \u3000][０-９]+)*分(?:↩[ \u3000])?の(?:↩[ \u3000])?[０-９]+(?:↩[ \u3000][０-９]+)*)↩/g;

/** 推測で分割せず、確認できるよう元の文字列を返す。 */
function unresolved(value: string): SplitPersonTextsResult {
  return { persons: [], unresolvedText: [value] };
}

/**
 * extractLabeledItems が作った一項目を、一人分ずつの原文に分ける。
 * 持分が記載される「共有者」と、それ以外の人物項目で書式を分ける。
 * どちらも、この関数では住所の結合や氏名の空白除去を行わない。
 */
export function splitPersonTexts(
  item: ExtractedLabeledItem
): SplitPersonTextsResult {
  const value = item.value;

  switch (item.label) {
    case "所有者":
    case "債権者":
    case "債務者": {
      const split = splitAddressThenName(value);
      if (split === null) return unresolved(value);

      return {
        persons: [{ addressRaw: split.addressRaw, shareRaw: null, nameRaw: split.nameRaw }],
        unresolvedText: [],
      };
    }

    case "共有者": {
      // 例: 「住所①↩持分①↩氏名①↩住所②↩持分②↩氏名②」
      // split はキャプチャした持分も残すので、次の5要素になる。
      // [住所①, 持分①, 氏名①↩住所②, 持分②, 氏名②]
      const parts = value.split(SHARE_PATTERN);
      //   熊本県八代市古閑中町７０８番地２６
      // 　持分１７６０００分の２４６５
      // 　奥秀史奥秀史奥秀史奥秀史奥秀史合
      // 　同会社
      // 　熊本県八代市古閑中町７０８番地２６
      // 　１７６０００７６０００７６０００分
      // 　の２４６５
      // 　奥　珠　紀

      //   熊本県八代市古閑中町７０８番地２６ (0) ← 最初に取り除く
      //   ,
      // 　持分１７６０００分の２４６５ (1)
      //  ,
      // 　奥秀史奥秀史奥秀史奥秀史奥秀史合 (2)
      // 　同会社
      // 　熊本県八代市古閑中町７０８番地２６
      //  ,
      // 　１７６０００７６０００７６０００分 (3)
      // 　の２４６５
      //   ,
      // 　奥　珠　紀 (4)

      // 　持分１７６０００分の２４６５ (1) ← 奇数目が持分
      //  ,
      // 　奥秀史奥秀史奥秀史奥秀史奥秀史合 (2) ← 偶数名は、氏名＋次の住所　または　氏名（最後の行の場合）
      // 　同会社
      // 　熊本県八代市古閑中町７０８番地２６
      //  ,
      // 　１７６０００７６０００７６０００分 (3)  ← 奇数目が持分
      // 　の２４６５
      //   ,
      // 　奥　珠　紀 (4) ← 氏名（最後の行の場合）

      // 一人なら3要素。以後一人増えるごとに「持分・その後の文字列」の2要素が増える。
      // つまり人数を n とすると要素数は 3 + 2 × (n - 1) = 2n + 1。
      // 持分が見つからない場合、またはこの並びでない場合は原文を残す。
      if (
        parts.length < 3 ||
        parts.length % 2 !== 1 ||
        !parts[0].trim() ||
        !parts[1].trimStart().startsWith("持分")
      ) {
        return unresolved(value);
      }

      const persons: PersonText[] = [];
      let addressRaw = parts[0]; // 最初の持分より前は、一人目の住所。

      // 奇数番目が持分、その直後の偶数番目が氏名（または氏名＋次の住所）。
      for (let index = 1; index < parts.length; index += 2) {
        const shareRaw = parts[index];
        const textAfterShare = parts[index + 1];
        if (!shareRaw.trim() || !textAfterShare.trim()) {
          return unresolved(value);
        }

        if (index < parts.length - 2) {
          // 最後の持分より前なら、次の持分がある。氏名と次の住所を分ける。
          // 次の持分があるなら、この部分は「氏名①↩住所②」。
          // 分けた住所②は次のループで使う。
          const split = splitNameThenAddress(textAfterShare);
          if (split === null) return unresolved(value);
          persons.push({ addressRaw, shareRaw, nameRaw: split.nameRaw });
          addressRaw = split.addressRaw;
        } else {
          // 最後の持分より後は、最後の人の氏名だけ。
          persons.push({ addressRaw, shareRaw, nameRaw: textAfterShare });
        }
      }

      // 途中で一か所でも分割できなければ、部分的な結果は返さない。
      return { persons, unresolvedText: [] };
    }

    default:
      return unresolved(value);
  }
}
