/** 登記の対象として読み取る権利と登記記録の種類。 */
export const RightType = {
  OWNERSHIP: "所有権",
  SUPERFICIES: "地上権",
  EMPHYTEUSIS: "永小作権",
  EASEMENT: "地役権",
  PRIORITY_LIEN: "先取特権",
  PLEDGE: "質権",
  MORTGAGE: "抵当権",
  REVOLVING_MORTGAGE: "根抵当権",
  LEASE: "賃借権",
  SPOUSAL_RESIDENCE: "配偶者居住権",
  QUARRYING: "採石権",
  REPURCHASE: "買戻権",
  PROVISIONAL_REGISTRATION: "仮登記",
} as const;

export type RightType = (typeof RightType)[keyof typeof RightType];

type RightCategory = "所有権" | "用益権" | "担保権" | "その他" | "登記記録";

/** 登記の目的を解析する際に使う、権利の種類ごとの分類。 */
export const RIGHT_CATEGORY = {
  [RightType.OWNERSHIP]: "所有権",

  [RightType.SUPERFICIES]: "用益権",
  [RightType.EMPHYTEUSIS]: "用益権",
  [RightType.EASEMENT]: "用益権",
  [RightType.LEASE]: "用益権",
  [RightType.SPOUSAL_RESIDENCE]: "用益権",
  [RightType.QUARRYING]: "用益権",

  [RightType.PRIORITY_LIEN]: "担保権",
  [RightType.PLEDGE]: "担保権",
  [RightType.MORTGAGE]: "担保権",
  [RightType.REVOLVING_MORTGAGE]: "担保権",

  [RightType.REPURCHASE]: "その他",

  [RightType.PROVISIONAL_REGISTRATION]: "登記記録",
} satisfies Record<RightType, RightCategory>;

const RIGHT_TYPES_BY_LENGTH = Object.values(RightType).sort(
  (a, b) => b.length - a.length,
);

const RIGHT_SPLIT_PATTERN = new RegExp(
  "(" + RIGHT_TYPES_BY_LENGTH.join("|") + ")",
  "u",
);

/** 権利名で文字列を分割し、区切りに使った権利名も結果に残す。 */
export function splitByRightType(text: string): string[] {
  return text.split(RIGHT_SPLIT_PATTERN);
}

export function findRightAtEnd(text: string): RightType | null {
  return RIGHT_TYPES_BY_LENGTH.find((right) => text.endsWith(right)) ?? null;
}

/** 文字列の先頭に一致する最も長い権利名を返す。一致がなければ null。 */
export function findRightAtStart(text: string): RightType | null {
  return RIGHT_TYPES_BY_LENGTH.find((right) => text.startsWith(right)) ?? null;
}
