import { ActionType } from "../constants/ActionType";
import { RightType } from "../constants/RightType";
import type { Right } from "../model/Right";
import { OwnershipRight } from "../model/ownership/OwnershipRight";
import type { RightRegistrationItem } from "./RightRegistrationItem";

/** 登記の動作と権利の種類から、対応する権利モデルを生成する。 */
export class RightModelFactory {
  /** 所有権を創設する主登記または所有権移転の主登記から所有権モデルを生成する。対象外の行や名義人を読めない場合は null。 */
  static create(
    item: Pick<RightRegistrationItem, "purpose" | "rank" | "matterRecord">,
  ): Right | null {
    const { action, rightType } = item.purpose;

    if (rightType !== RightType.OWNERSHIP || !item.rank.isMain) {
      return null;
    }

    // 登記の動作が所有権を創設するか、所有権移転の主登記であれば、所有権モデルを生成する。
    // 甲区で移転の主登記があれば、所有権を創設する登記がなくても所有権モデルを生成する。
    if (action?.createsRight() || action?.type === ActionType.TRANSFER) {
      return OwnershipRight.fromMatter(item.matterRecord);
    }

    return null;
  }
}
