import { RightActionType } from "../constants/ActionType";
import { RightType } from "../constants/RightType";
import { HolderChange } from "../holder-change/HolderChange";
import type { RightRegistrationItem } from "../registration/RightRegistrationItem";
import { OwnershipRight } from "./ownership/OwnershipRight";
import type { Right } from "./Right";

/** 登記行一件から生成した権利または名変のモデル。 */
export type RightModel =
  | { readonly kind: "right"; readonly value: Right }
  | { readonly kind: "holderChange"; readonly value: HolderChange };

/** 一件の登記行から対応するモデルを選んで作る。 */
export class RightModelFactory {
  /** 権利または名変のモデルを一つ作る。対象外や読み取れない場合は null。 */
  static create(item: RightRegistrationItem): RightModel | null {
    const right = RightModelFactory.createRight(item);
    if (right !== null) {
      return { kind: "right", value: right };
    }

    const holderChange = HolderChange.fromItem(item);
    if (holderChange !== null) {
      return { kind: "holderChange", value: holderChange };
    }

    return null;
  }

  /** 所有権を創設する主登記または所有権移転の主登記から所有権モデルを生成する。対象外の行や名義人を読めない場合は null。 */
  private static createRight(
    item: Pick<RightRegistrationItem, "purpose" | "rank" | "matterRecord">,
  ): Right | null {
    const { actionType, rightType, provisionalRegistration } = item.purpose;

    if (
      rightType !== RightType.OWNERSHIP ||
      !item.rank.isMain ||
      provisionalRegistration !== null
    ) {
      return null;
    }

    // 登記の動作が所有権を創設するか、所有権移転の主登記であれば、所有権モデルを生成する。
    // 甲区で移転の主登記があれば、所有権を創設する登記がなくても所有権モデルを生成する。
    if (item.purpose.isRightCreation() || actionType === RightActionType.TRANSFER) {
      return OwnershipRight.fromMatter(item.matterRecord);
    }

    return null;
  }
}
