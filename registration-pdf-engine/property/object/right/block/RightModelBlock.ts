import type { Right } from "../model/Right";
import type { RightRegistrationItem } from "../registration/RightRegistration";
import type { Tag } from "./tag/tag";

/** 一つの権利と、その権利に関わる登記行をまとめる。 */
export type RightModelBlock = {
  readonly right: Right;
  readonly sourceItem: RightRegistrationItem;
  readonly relatedItems: readonly RightRegistrationItem[];
  readonly tags: readonly Tag[];
};
