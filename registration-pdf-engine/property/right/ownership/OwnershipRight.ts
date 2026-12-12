import type { RegisteredHolder } from "../../object/right/registered-person/RegisteredHolder";
import { createRegisteredHolder } from "../../object/right/registered-person/createRegisteredHolder";
import { RightType } from "../../object/right/constants/RightType";
import { Right } from "../Right";
import { ActionType } from "../../object/right/constants/ActionType";
import type { RightRegistrationRow } from "../record/RightRegistration";

/** 一つの主登記に記録された所有権。後続登記を反映した現在値は別に計算する。 */
export class OwnershipRight extends Right {
  readonly kind: RightType = "所有権";

  constructor(registeredHolders: readonly RegisteredHolder[]) {
    super(registeredHolders);
  }

  /** 所有者を読み取る起点となる保存・移転の主登記を選ぶ。 */
  static isOwnershipStartingRow(row: RightRegistrationRow): boolean {
    const text = row.purpose.originalText.replace(/[\s↩]/g, "");
    return row.rank.isMain && (
      text.endsWith(ActionType.PRESERVATION) ||
      text.endsWith(ActionType.TRANSFER)
    );
  }

  static fromHolderText(holderText: string): OwnershipRight | null {
    const holders = createRegisteredHolder(holderText);
    if (holders === null) return null;

    return new OwnershipRight(holders);
  }
}
