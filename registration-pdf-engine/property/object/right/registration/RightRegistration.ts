import type { MatterRecord } from "../../../physical/section/right/MatterRecord";
import type { RightSection } from "../../../physical/section/right/RightSection";
import type { RightTableRow } from "../../../physical/section/right/RightTableRow";
import { Purpose } from "./purpose/Purpose";
import type { PurposeTag } from "../block/tag/tag";
import { getPurposeTags } from "./purpose/getPurposeTags";
import { Rank } from "./rank/Rank";
import type { Receipt } from "./receipt/Receipt";
import { parseReceipt } from "./receipt/parseReceipt";

/** 権利部の一行。原文と、各列から読み取った情報を対応させる。 */
export class RightRegistrationItem {
  readonly purpose: Purpose;
  /** 登記の目的から読み取った権利の種類と動作。 */
  readonly tags: readonly PurposeTag[];
  readonly receipt: Receipt | null;
  readonly matter: MatterRecord;

  /** 区内の連番と順位の位置を保持し、順位と区分を使って各列を読み取る。 */
  constructor(
    readonly id: number,
    readonly rankLocation: string,
    readonly row: RightTableRow,
    readonly rank: Rank,
    sectionType: RightSection["sectionType"],
  ) {
    this.purpose = Purpose.fromText(row.registrationPurpose, sectionType, rank);
    this.tags = getPurposeTags(this.purpose.originalText, sectionType);
    this.receipt = parseReceipt(row.receipt);
    this.matter = row.matter;
  }

  /** 目的欄の動作が権利モデルの生成対象なら true を返す。動作を特定できなければ false。 */
  createRight(): boolean {
    return this.purpose.action?.createsRight() ?? false;
  }
}

/** 権利部の登記行を、登記簿に現れた順に保持する。 */
export class RightRegistrationRow {
  private constructor(
    readonly sectionType: RightSection["sectionType"],
    readonly rows: readonly RightRegistrationItem[],
  ) {}

  /** 区内の行に 0 始まりの連番を振る。順位の位置を確定できない場合や、重複した場合は null。 */
  static fromSection(section: RightSection): RightRegistrationRow | null {
    const rows: RightRegistrationItem[] = [];
    const usedRankLocations = new Set<string>();
    let currentMainRank: Rank | null = null;

    for (const sourceRow of section.getRowsWithoutMargins()) {
      const rank = Rank.fromText(sourceRow.rankNumber);
      if (rank === null) return null;

      const location = rank.getFullLocation(currentMainRank);
      if (location === null) return null;

      const rankLocation = location.join("-");
      if (usedRankLocations.has(rankLocation)) return null;

      const row = new RightRegistrationItem(
        rows.length,
        rankLocation,
        sourceRow,
        rank,
        section.sectionType,
      );
      rows.push(row);
      usedRankLocations.add(rankLocation);
      if (rank.isMain) currentMainRank = rank;
    }

    return new RightRegistrationRow(section.sectionType, rows);
  }

  /** 区内の連番に対応する登記行を返す。該当する行がなければ null。 */
  getItemById(id: number): RightRegistrationItem | null {
    return this.rows[id] ?? null;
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
