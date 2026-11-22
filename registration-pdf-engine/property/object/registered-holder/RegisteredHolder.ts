/** 登記名義人に共通する、登記から読み取った情報。 */
type HolderBase = {
  /** 住所・氏名の変更後も同じ名義人を参照するためのアプリ内ID。 */
  readonly id: string
  /** 登記から読み取った氏名または名称。変更登記で上書きしない。 */
  readonly name: string
  /** 登記から読み取った住所または所在地。変更登記で上書きしない。 */
  readonly address: string
}

/** 個人の登記名義人。 */
export type IndividualHolder = HolderBase & {
  readonly kind: 'individual'
}

/** 法人の登記名義人。会社法人等番号は登記から確認できない場合もある。 */
export type CorporateHolder = HolderBase & {
  readonly kind: 'corporate'
  /** 12桁の会社法人等番号。確認できない場合は null。 */
  readonly companyCorporateNumber: string | null
}

/** kind によって個人・法人を区別する。持分は権利側で扱う。 */
export type RegisteredHolder = IndividualHolder | CorporateHolder
