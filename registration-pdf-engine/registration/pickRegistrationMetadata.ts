import type { RegistrationMetadata } from "./RegistrationMetadata";
import { removeSpaces } from "../../shared/text/removeSpaces";

/*------------------------------------------------------------------------------------
    登記簿先頭から、情報取得日時と閉鎖状態を取得する。
 *------------------------------------------------------------------------------------*/
export function pickRegistrationMetadata(
  rawPdfText: string,
): RegistrationMetadata {
  // 最初の外枠より前だけがメタデータ領域。
  const metadataText = rawPdfText.match(/^(.+?)┏/s)?.[1];

  if (metadataText === undefined) {
    throw new Error("登記のメタデータ領域を取得できません。");
  }

  // 全角・半角空白を除き、PDFに記載された日付と時刻の表記は保つ。
  const textWithoutSpaces = removeSpaces(metadataText);
  const match = textWithoutSpaces.match(
    /([０-９]{4}／[０-９]{2}／[０-９]{2})([０-９]{2}：[０-９]{2})現在の情報です。/,
  );

  if (match === null) {
    throw new Error("登記の情報取得日時を取得できません。");
  }

  return {
    date: match[1],
    time: match[2],
    isClosed: textWithoutSpaces.includes("これは閉鎖された登記簿です。"),
  };
}
