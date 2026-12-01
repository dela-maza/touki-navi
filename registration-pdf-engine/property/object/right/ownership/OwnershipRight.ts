import type { RegisteredHolder } from "../registered-person/holder/RegisteredHolder";
import { RightType } from "../constants/RightType";
import { Right } from "../Right";

/** 一つの主登記に記録された所有権。後続登記を反映した現在値は別に計算する。 */
export class OwnershipRight extends Right {
  readonly kind: RightType = "所有権";
  readonly registeredHolders: readonly RegisteredHolder[];

  constructor(registeredHolders: readonly RegisteredHolder[]) {
    super();
    this.registeredHolders = [...registeredHolders];
  }
}
