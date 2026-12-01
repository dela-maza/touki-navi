/** 登記名義人表示事項の変更・更正で示された値。対象者の特定と適用は後で行う。 */
export type HolderChange = {
  readonly cause: string;
  /** 事項欄に記された項目名。例:「共有者奥田千里の住所」。 */
  readonly item: string;
  readonly address: string | null;
  readonly name: string | null;
  /** 原因・名義人の項目に続く、未解釈の登記事項。 */
  readonly remains: Record<string, string>;
};
