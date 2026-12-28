import type { ShareFraction } from "../../../../../shared/share/ShareFraction";
import type { CorporatePerson, IndividualPerson } from "./Person";

/** 登記名義人の人物情報と、登記に記載された持分。 */
export type RegisteredHolder = (
  | IndividualPerson
  | (CorporatePerson & { readonly handlingBranch?: string | null })
) & {
  readonly share: ShareFraction | null;
};
