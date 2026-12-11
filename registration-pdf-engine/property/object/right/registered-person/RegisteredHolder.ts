import type { RegisteredShare } from "../../../../../shared/share/Share";
import type { CorporatePerson, IndividualPerson, Person } from "./Person";

/** 登記名義人に共通する人物情報。 */
export abstract class RegisteredHolderBase {
  readonly id: string;
  readonly name: string;
  readonly address: string;

  protected constructor(person: Person) {
    this.id = person.id;
    this.name = person.name;
    this.address = person.address;
  }
}

/** 個人の登記名義人。持分の記載がなければ share は null。 */
export class IndividualHolder extends RegisteredHolderBase implements IndividualPerson {
  readonly kind = "individual";
  readonly share: RegisteredShare | null;

  constructor(person: IndividualPerson, share: RegisteredShare | null) {
    super(person);
    this.share = share;
  }
}

export class CorporateHolder extends RegisteredHolderBase implements CorporatePerson {
  readonly kind = "corporate";
  readonly share: RegisteredShare | null;
  readonly companyCorporateNumber: string | null;
  /** 登記事項に記載された取扱店。 */
  declare readonly handlingBranch?: string | null;

  constructor(
    person: CorporatePerson,
    share: RegisteredShare | null,
    handlingBranch?: string | null,
  ) {
    super(person);
    this.share = share;
    this.companyCorporateNumber = person.companyCorporateNumber;
    if (handlingBranch !== undefined) {
      this.handlingBranch = handlingBranch;
    }
  }
}

export type RegisteredHolder = IndividualHolder | CorporateHolder;
