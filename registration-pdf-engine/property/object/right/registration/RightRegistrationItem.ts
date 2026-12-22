import type { MatterRecord } from "../../../physical/section/right/MatterRecord";
import type { RightSection } from "../../../physical/section/right/RightSection";
import type { RightTableRow } from "../../../physical/section/right/RightTableRow";
import { RightModelFactory, type RightModel } from "../model/RightModel";
import { Purpose } from "./purpose/Purpose";
import type { Rank } from "./rank/Rank";
import type { Receipt } from "./receipt/Receipt";
import { parseReceipt } from "./receipt/parseReceipt";
import { Tag } from "./tag/tag";

/** 権利部の一行。原文と、各列から読み取った情報を対応させる。 */
export class RightRegistrationItem {
  readonly purpose: Purpose;
  readonly tag: Tag;
  readonly receipt: Receipt | null;
  readonly matterRecord: MatterRecord;
  readonly model: RightModel | null;

  /** 区内の連番と順位の位置を保持し、各列から権利または名変のモデルを作る。
   * 生成対象外や解析できない場合は model が null。 */
  constructor(
    readonly id: number,
    readonly rankLocation: readonly string[],
    readonly row: RightTableRow,
    readonly rank: Rank,
    sectionType: RightSection["sectionType"],
  ) {
    this.purpose = Purpose.fromText(row.registrationPurpose, sectionType, rank);
    this.tag = Tag.fromPurpose(this.purpose);
    this.receipt = parseReceipt(row.receipt);
    this.matterRecord = row.matterRecord;
    this.model = RightModelFactory.create(this);
  }

  /** 主登記からこの行までの順位をつなぎ、区内で使う順位 ID を返す。 */
  createId(): string {
    return this.rankLocation.join("-");
  }

  /** 目的欄の動作が権利モデルの生成対象なら true を返す。動作を特定できなければ false。 */
  isRightCreation(): boolean {
    return this.purpose.action?.isRightCreation() ?? false;
  }
}
