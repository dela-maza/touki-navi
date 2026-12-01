/** 権利部に記録された個人または法人。持分や登記上の役割は含めない。 */
type PersonBase = {
  /** アプリ内で人物・法人を参照するためのID。 */
  readonly id: string;
  readonly name: string;
  readonly address: string;
};

export type IndividualPerson = PersonBase & {
  readonly kind: "individual";
};

export type CorporatePerson = PersonBase & {
  readonly kind: "corporate";
  /** 会社法人等番号。 */
  readonly companyCorporateNumber: string | null;
};

export type Person = IndividualPerson | CorporatePerson;
