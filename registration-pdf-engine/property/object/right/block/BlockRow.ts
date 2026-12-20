import type { RightModelBlock } from "./RightModelBlock";

/** 一つの区の権利ブロックを保持する。 */
export class BlockRow {
  /** 区内の権利ブロックを受け取る。 */
  constructor(readonly items: readonly RightModelBlock[]) {}

  /** 区内の登記行IDから所属ブロックを返す。見つからなければ null。 */
  getBlock(itemId: number): RightModelBlock | null {
    // まず権利本体の登記行（rightItem）のIDで検索する。
    const rightBlock = this.items.find((block) => block.rightItem.id === itemId);
    if (rightBlock !== undefined) return rightBlock;

    // 次に名変など、権利本体以外の関連行（relatedItems）のIDで検索する。
    const relatedBlock = this.items.find((block) =>
      block.relatedItems.some((item) => item.id === itemId),
    );
    return relatedBlock ?? null;
  }
}
