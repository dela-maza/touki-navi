import { SectionType } from "../../../section/SectionType";
import { ActionType } from "../../../object/right/constants/ActionType";
import { RightType } from "../../../object/right/constants/RightType";

type RightSectionType =
  | typeof SectionType.KOU_RIGHT
  | typeof SectionType.OTSU_RIGHT;

/** 権利の種類と登記の動作を区別して保持するタグ。 */
export type PurposeTag =
  | { readonly kind: "right"; readonly value: RightType }
  | { readonly kind: "action"; readonly value: ActionType };

/** 登記の目的に明示された権利と動作を、甲区・乙区の別に応じてタグにする。 */
export function getPurposeTags(
  purpose: string,
  section: RightSectionType
): PurposeTag[] {
  // 抹消は他の語が含まれていても、権利や名変を判定しない。
  if (purpose.endsWith(ActionType.CANCELLATION)) {
    return [{ kind: "action", value: ActionType.CANCELLATION }];
  }

  if (purpose.includes("登記名義人")) {
    if (purpose.includes(ActionType.CORRECTION)) {
      return [{ kind: "action", value: ActionType.HOLDER_CORRECTION }];
    }
    if (purpose.includes(ActionType.CHANGE)) {
      return [{ kind: "action", value: ActionType.HOLDER_CHANGE }];
    }
  }

  if (section === SectionType.KOU_RIGHT) {
    const isOwnership =
      purpose.includes(RightType.OWNERSHIP) || purpose.includes("持分");
    const action = [ActionType.TRANSFER, ActionType.PRESERVATION, ActionType.CORRECTION].find(
      (value) => purpose.includes(value)
    );

    return isOwnership && action
      ? [
          { kind: "right", value: RightType.OWNERSHIP },
          { kind: "action", value: action },
        ]
      : [];
  }

  // 「根抵当権」は「抵当権」も含むため、長い権利名を先に調べる。
  const right = [RightType.MORTGAGE, RightType.REVOLVING_MORTGAGE, RightType.PLEDGE]
    .sort((a, b) => b.length - a.length)
    .find((value) => purpose.includes(value));
  const action = [ActionType.ESTABLISHMENT, ActionType.CHANGE, ActionType.CORRECTION]
    .find((value) => purpose.includes(value));

  return right && action
    ? [
        { kind: "right", value: right },
        { kind: "action", value: action },
      ]
    : [];
}
