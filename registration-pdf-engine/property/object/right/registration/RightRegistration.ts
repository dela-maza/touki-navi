import type { RightSection } from "../../../physical/section/right/RightSection";
import { BlockIndex } from "../block/BlockIndex";
import type { RegisteredHolder } from "../registered-person/RegisteredHolder";
import { Rank } from "./rank/Rank";
import { resolveValidHolders } from "./resolveValidHolders";
import { RightRegistrationItem } from "./RightRegistrationItem";

/** 権利部の登記行を登記簿順に保持し、行IDから所属ブロックを引けるようにする。 */
export class RightRegistration {
  readonly blockIndex: BlockIndex;

  /** 区内の登記行を保持し、その行から権利ブロックの索引を作る。 */
  private constructor(
    readonly sectionType: RightSection["sectionType"],
    readonly rows: readonly RightRegistrationItem[],
  ) {
    this.blockIndex = BlockIndex.fromRegistration(this);
  }

  /** 区内の行に 0 始まりの連番を振る。順位の位置を確定できない場合や、重複した場合は null。 */
  static fromSection(section: RightSection): RightRegistration | null {
    const rows: RightRegistrationItem[] = [];
    const usedRankIds = new Set<string>();
    let currentMainRank: Rank | null = null;

    for (const sourceRow of section.getRowsWithoutMargins()) {
      const rank = Rank.fromText(sourceRow.rankNumber);
      if (rank === null) return null;

      const location = rank.getFullLocation(currentMainRank);
      if (location === null) return null;

      const row = new RightRegistrationItem(
        rows.length,
        location,
        sourceRow,
        rank,
        section.sectionType,
      );
      const rankId = row.createId();
      if (usedRankIds.has(rankId)) return null;

      rows.push(row);
      usedRankIds.add(rankId);
      if (rank.isMain) currentMainRank = rank;
    }

    return new RightRegistration(section.sectionType, rows);
  }

  /** 区内の連番に対応する登記行を返す。該当する行がなければ null。 */
  getItemById(id: number): RightRegistrationItem | null {
    return this.rows[id] ?? null;
  }

  /** 権利行の名義人に後続の名変を反映する。権利モデルや所属先がなければ null。 */
  getValidHolders(itemId: number): readonly RegisteredHolder[] | null {
    return resolveValidHolders(this, itemId);
  }

  /** 指定行が属する主登記を返す。指定行が主登記ならその行、見つからなければ null。 */
  findMainRow(id: number): RightRegistrationItem | null {
    let row = this.getItemById(id);

    while (row !== null) {
      if (row.rank.isMain) return row;
      row = this.getItemById(row.id - 1);
    }

    return null;
  }

  /** 指定行の主登記と配下の付記行を登記簿順に返す。指定行がなければ空配列。 */
  getMainRowAndDescendants(id: number): readonly RightRegistrationItem[] {
    const mainRow = this.findMainRow(id);
    if (mainRow === null) return [];

    const rows = [mainRow];
    for (let index = mainRow.id + 1; index < this.rows.length; index++) {
      const row = this.rows[index];
      if (row.rank.isMain) break;

      rows.push(row);
    }

    return rows;
  }
}
