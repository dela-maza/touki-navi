import type { Right } from "../model/Right";
import type { RightRegistrationItem } from "../registration/RightRegistrationItem";
import type { Tag } from "./tag/tag";

/** 一つの権利と、その権利に関わる登記行をまとめる。 */
export class RightModelBlock {
  /** 権利モデル、起点行、関連行とタグを保持する。 */
  constructor(
    readonly right: Right,
    readonly rightItem: RightRegistrationItem,
    readonly relatedItems: RightRegistrationItem[],
    readonly tags: Tag[],
  ) {}

  /** ブロックの起点となる登記行の順位位置を返す。 */
  get rankLocation(): readonly string[] {
    return this.rightItem.rankLocation;
  }
}
