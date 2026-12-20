import { RightModelFactory } from "../registration/RightModelFactory";
import type { RightRegistrationItem } from "../registration/RightRegistrationItem";
import type { RightRegistrationRow } from "../registration/RightRegistrationRow";
import { RightModelBlock } from "./RightModelBlock";
import { Tag } from "./tag/tag";

/** 区内の登記行から権利ブロックを作り、所属を確定できない行も返す。 */
export function buildRightModelBlocks(registration: RightRegistrationRow): {
  blocks: readonly RightModelBlock[];
  unassignedItems: readonly RightRegistrationItem[];
} {
  // 作った RightModelBlock を登記行の走査順に入れる配列
  const blocks: RightModelBlock[] = [];
  // どの権利ブロックにも入らなかった登記行を残す配列
  const unassignedItems: RightRegistrationItem[] = [];

  let index = -1; // まだブロックを作っていない。

  for (const item of registration.rows) {
    // 主登記は深さ 0、付記は 1、付記の付記は 2。
    const depth = item.rank.getAppendixDepth();
    const right = RightModelFactory.create(item);

    // 権利モデルを作れた場合は新しいブロックを作る。
    if (right !== null) {
      const tags = [Tag.fromPurpose(item.purpose)];
      const block = new RightModelBlock(right, item, [], tags);
      blocks.push(block);

      index = blocks.length - 1; // 今作ったブロックの位置。
      continue;
    }

    if (depth > 0 && !item.createRight()) {
      // 主登記番号を含むので、直近の親の順位配列の長さは今の行の depth と同じ。
      /** 候補行が、今の行の直近の親かを判定する。 */
      const isParentItem = (candidate: RightRegistrationItem): boolean =>
        candidate.rankLocation.length === depth &&
        candidate.rankLocation.every(
          (number, position) => number === item.rankLocation[position],
        );

      // 親行は権利モデルの起点行にも、追加済みの関連行にもあり得る。
      const parentBlockIndex = blocks.findIndex(
        // 親行が権利モデルの起点行か、関連行かを判定する。
        (block) =>
          isParentItem(block.rightItem) ||
          block.relatedItems.some(isParentItem),
      );

      if (parentBlockIndex !== -1) {
        index = parentBlockIndex;
        const currentBlock = blocks[index];

        currentBlock.relatedItems.push(item);
        currentBlock.tags.push(Tag.fromPurpose(item.purpose));
        continue;
      }
    }

    unassignedItems.push(item);
  }

  return { blocks, unassignedItems };
}
