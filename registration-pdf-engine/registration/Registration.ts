import { removeSpaces } from "../../shared/text/removeSpaces";

/** 不動産登記・商業登記に共通する取得情報。 */
export interface RegistrationMetadata {
  // 情報取得日
  readonly date: string;

  // 情報取得時刻
  readonly time: string;

  // 閉鎖された登記簿か
  readonly isClosed: boolean;
}

/** 登記簿の原文と取得情報を保持する基底クラス。 */
export abstract class Registration {
  readonly metadata: RegistrationMetadata;

  /** 登記簿の原文を保持し、先頭から取得日時と閉鎖状態を読み取る。 */
  protected constructor(readonly rawPdfText: string) {
    this.metadata = Registration.pickRegistrationMetadata(rawPdfText);
  }

  /** 最初の外枠より前から取得日時と閉鎖状態を読む。領域や日時を特定できなければ例外を投げる。 */
  private static pickRegistrationMetadata(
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
}
