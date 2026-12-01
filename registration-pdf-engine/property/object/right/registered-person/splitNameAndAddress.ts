/** 住所と氏名・名称の境界だけを決めた原文。改行と字下げは残す。 */
export type NameAndAddress = {
  readonly nameRaw: string;
  readonly addressRaw: string;
};

/**
 * 所有者の「住所 → 氏名・名称」を分ける。
 * 2行なら1行目が住所。3行以上なら、最終行の文字間空白をまず調べる。
 */
export function splitAddressThenName(text: string): NameAndAddress | null {
  const lines = text.split("↩");
  if (lines.length < 2) return null;

  const lastLine = lines.at(-1) ?? "";
  // 「伊　東」のように文字と文字の間に空白があれば、最終行を氏名とみなす。
  // trimStart は判定用だけ。戻り値では字下げを保持する。
  const hasNameSpacing = /[^ \u3000][ \u3000][^ \u3000]/.test(
    lastLine.trimStart()
  );

  if (lines.length > 2 && !hasNameSpacing) {
    // 3行で2行目が短い、または全角数字から始まれば住所の続きと推定する。
    // 4行以上にはこの規則を広げない。
    const secondLine = lines[1].trimStart();
    const secondLineLooksLikeAddress =
      secondLine.length > 0 &&
      (secondLine.length < 3 || /^[０-９]/.test(secondLine));
    if (lines.length !== 3 || !secondLineLooksLikeAddress) return null;
  }

  // 最後の物理改行で原文を切る。住所中の ↩ も氏名行の字下げも残る。
  const boundary = text.lastIndexOf("↩");
  const addressRaw = text.slice(0, boundary);
  const nameRaw = text.slice(boundary + 1);
  return addressRaw.trim() && nameRaw.trim()
    ? { addressRaw, nameRaw }
    : null;
}

/**
 * 次の行が住所の先頭らしいかを調べる補助判定。
 * 「熊本県…」「熊本市…」などの地名を手掛かりにする。
 * 地名の完全な検証ではない。旧地名などを拾えない場合は分割を保留する。
 */
function looksLikeAddressStart(line: string): boolean {
  return /^[ \u3000]*[^↩０-９0-9]{1,15}(?:都|道|府|県|市|区|郡|町|村)/.test(
    line
  );
}

/**
 * 二つの持分の間に残った「氏名・名称↩次の人の住所」を分ける。
 * 例: 「　奥秀史…合↩　同会社↩　熊本県八代市…」
 * 戻り値は整形後の値ではなく、↩ と字下げを残した原文。
 */
export function splitNameThenAddress(text: string): NameAndAddress | null {
  const lines = text.split("↩");
  if (lines.length < 2) return null;

  // 2行だけなら、先頭行を氏名・名称、次行を住所として切れる。
  let nameEndIndex = 0;
  // 3行以上なら、氏名・名称が途中で折り返された可能性がある。
  if (lines.length > 2) {
    // 各行について「この行で氏名が終わり、次の行から住所か」を調べる。
    // 最終行には次の行がないため候補にしない。
    // 物理行が21文字未満で終わり、次行が住所らしい位置だけを配列に残す。
    // flatMap の [index] は候補一個、[] は候補なしを表す。
    const boundaries = lines.flatMap((line, index) =>
      index < lines.length - 1 &&
      line.length < 21 &&
      looksLikeAddressStart(lines[index + 1])
        ? [index]
        : []
    );
    if (boundaries.length === 1) {
      nameEndIndex = boundaries[0];
    } else if (boundaries.length === 0 && lines.length === 3) {
      // 所有者側と同じく、3行の2行目が3文字未満なら前の値の続きとみる。
      // こちらは「氏名・名称 → 住所」なので、短い2行目は氏名・名称の続き。
      // 数字始まりは住所の先頭かもしれないため、この逆順には流用しない。
      const secondLine = lines[1].trimStart();
      if (
        secondLine.length === 0 ||
        secondLine.length >= 3 ||
        /^[０-９]/.test(secondLine)
      ) {
        return null;
      }
      nameEndIndex = 1;
    } else {
      // 候補が複数ある場合や、3行以外で見つからない場合は保留。
      return null;
    }
  }

  // nameEndIndex の行までが氏名。次行以降が住所。
  // split で分けた行を ↩ で戻すため、元の物理文字列が保たれる。
  const nameRaw = lines.slice(0, nameEndIndex + 1).join("↩");
  const addressRaw = lines.slice(nameEndIndex + 1).join("↩");
  return nameRaw.trim() && addressRaw.trim() ? { nameRaw, addressRaw } : null;
}
