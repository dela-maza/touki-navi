export type OfficeLink = {
  /** 各法務局の登記管轄一覧ページの絶対 URL。例: https://houmukyoku.moj.go.jp/miyazaki/table/shikyokutou/all.html */
  url: string;
  /** 全国一覧のリンクに表示される文字列。例: 宮崎地方法務局(宮崎県) */
  label: string;
};

/** 登記管轄一覧表の <tr> 1行（1庁）から作るデータ。 */
export type Jurisdiction = {
  /** 法務局名と行の庁名を合わせた名前。例: 宮崎地方法務局 日南支局 */
  office: string;
  /** その庁の「案内図」の絶対 URL。例: https://houmukyoku.moj.go.jp/miyazaki/table/shikyokutou/all/nichinan.html */
  officeGuideMapLink: string;
  /** 不動産登記管轄区域の <td> 内側の HTML。例: 日南市<br>串間市 */
  propertyRaw: string;
  /** propertyRaw を区切り文字で分けた検索用配列。例: ["日南市", "串間市"] */
  propertyJurisdictions: string[];
  /** 商業・法人登記管轄区域の <td> 内側の HTML。 */
  corporateRaw: string;
  /** corporateRaw を区切り文字で分けた配列。現状は取扱事務の説明文も含む。 */
  corporateJurisdictions: string[];
};

/** 住所検索で一致した庁と、一致に使われた管轄文字列。 */
export type JurisdictionMatch = Jurisdiction & {
  /** 入力住所に含まれていた propertyJurisdictions の要素。例: ["日南市"] */
  matchedTerms: string[];
  /** 原文中の一致箇所を <span> で囲んだ表示用 HTML。 */
  highlightedPropertyHtml: string;
};
