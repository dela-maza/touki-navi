import type { MatterRecord } from "../../../../physical/section/right/MatterRecord";
import type { RegisteredHolder } from "../../registered-person/RegisteredHolder";
import { RightType } from "../../constants/RightType";
import { Right } from "../Right";
// import { ActionType } from "../../constants/ActionType";
// import type { RightRegistrationItem } from "../../registration/RightRegistrationItem";

const REQUIRED_MATTER_KEYS: readonly string[] = [];
const OPTIONAL_MATTER_KEYS = ["共有物分割禁止の定め"] as const;

/** 一つの主登記に記録された所有権。後続登記を反映した現在値は別に計算する。 */
export class OwnershipRight extends Right {
  static readonly holderKeys = ["所有者", "共有者"] as const;

  readonly kind: RightType = "所有権";
  readonly requiredMatterKeys = REQUIRED_MATTER_KEYS;
  readonly optionalMatterKeys = OPTIONAL_MATTER_KEYS;

  /** 名義人と原因を保持し、登記事項欄があれば宣言した項目の値を読み取る。 */
  constructor(
    registeredHolders: readonly RegisteredHolder[],
    causeText?: string,
    matter?: MatterRecord,
  ) {
    super(
      registeredHolders,
      causeText,
      REQUIRED_MATTER_KEYS,
      OPTIONAL_MATTER_KEYS,
      matter,
    );
  }

  /** 登記事項から所有権を作る。名義人を読み取れなければ null。 */
  static fromMatter(matter: MatterRecord): OwnershipRight | null {
    const holders = this.readHolders(matter, this.holderKeys);
    if (holders === null) return null;

    return new OwnershipRight(holders, matter.records["原因"], matter);
  }
}
