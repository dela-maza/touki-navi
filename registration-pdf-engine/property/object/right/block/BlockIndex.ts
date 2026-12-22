import type { RightRegistrationItem } from "../registration/RightRegistrationItem";
import type { RightRegistration } from "../registration/RightRegistration";
import { buildBlocks } from "./buildBlocks";

type BlockItemIds = {
  readonly rightItemId: number;
  readonly relatedItemIds: readonly number[];
};

/** 区内の登記行IDから、同じ権利ブロックに属する行IDを引く。 */
export class BlockIndex {
  /** ブロックごとの起点行IDと関連行IDを保持する。 */
  constructor(private readonly items: readonly BlockItemIds[]) {}

  /** 区内の登記行からブロックを組み立て、各ブロックの行IDを取得する。 */
  static fromRegistration(registration: RightRegistration): BlockIndex {
    const { blocks } = buildBlocks(registration);
    const items = blocks.map((block) => ({
      rightItemId: block.rightItem.id,
      relatedItemIds: block.relatedItems.map((item) => item.id),
    }));

    return new BlockIndex(items);
  }

  /** 起点行IDを先頭にして所属ブロックの行IDを返す。該当なしなら null。 */
  getBlockItemIds(itemId: number): readonly number[] | null {
    // まず権利本体の行IDを探す。
    const rightBlock = this.items.find((block) => block.rightItemId === itemId);

    // 次に名変など、権利本体以外の行IDを探す。
    const block =
      rightBlock ??
      this.items.find((block) => block.relatedItemIds.includes(itemId));

    if (block === undefined) return null;

    return [block.rightItemId, ...block.relatedItemIds];
  }

  /** 同じ区の rows から所属ブロックの行を起点行順に返す。所属先がなければ null。 */
  getBlockItems(
    itemId: number,
    rows: readonly RightRegistrationItem[],
  ): readonly RightRegistrationItem[] | null {
    const itemIds = this.getBlockItemIds(itemId);
    if (itemIds === null) return null;

    return itemIds.map((id) => rows[id]);
  }
}
