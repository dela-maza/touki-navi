import type { Right } from "../model/Right";
import type { RightRegistrationItem } from "../registration/RightRegistrationItem";

/** 一つの権利と、その権利に関わる登記行をまとめる。 */
export class Block {
  /** 権利モデル、起点行、関連行を保持する。 */
  constructor(
    readonly right: Right,
    readonly rightItem: RightRegistrationItem,
    readonly relatedItems: RightRegistrationItem[],
  ) {}

  /** ブロックの起点となる登記行の順位位置を返す。 */
  get rankLocation(): readonly string[] {
    return this.rightItem.rankLocation;
  }
}
