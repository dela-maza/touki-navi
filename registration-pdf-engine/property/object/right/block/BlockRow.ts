import type { RightRegistrationItem } from "../registration/RightRegistrationItem";
import type { RightRegistration } from "../registration/RightRegistration";
import { buildBlocks } from "./buildBlocks";
import type { Block } from "./Block";

/** 一つの区の権利ブロックを保持する。 */
export class BlockRow {
  /** 区内の権利ブロックと、所属を確定できなかった登記行を保持する。 */
  constructor(
    readonly items: readonly Block[],
    readonly unassignedItems: readonly RightRegistrationItem[] = [],
  ) {}

  /** 一つの区の登記行から権利ブロックを組み立てて返す。 */
  static fromRegistration(registration: RightRegistration): BlockRow {
    const { blocks, unassignedItems } = buildBlocks(registration);
    return new BlockRow(blocks, unassignedItems);
  }

  /** 区内の登記行IDから所属ブロックを返す。見つからなければ null。 */
  getBlock(itemId: number): Block | null {
    // まず権利本体の登記行（rightItem）のIDで検索する。
    const rightBlock = this.items.find(
      (block) => block.rightItem.id === itemId,
    );
    if (rightBlock !== undefined) return rightBlock;

    // 次に名変など、権利本体以外の関連行（relatedItems）のIDで検索する。
    const relatedBlock = this.items.find((block) =>
      block.relatedItems.some((item) => item.id === itemId),
    );
    return relatedBlock ?? null;
  }
}
