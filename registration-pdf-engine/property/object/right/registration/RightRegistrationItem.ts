import type { MatterRecord } from "../../../physical/section/right/MatterRecord";
import type { RightTableRow } from "../../../physical/section/right/RightTableRow";
import type { RightModel } from "../model/RightModel";
import type { Rank } from "./rank/Rank";
import type { Receipt } from "./receipt/Receipt";
import { parseReceipt } from "./receipt/parseReceipt";

/** 権利部の一行。原文と、各列から読み取った情報を対応させる。 */
export class RightRegistrationItem {
  readonly receipt: Receipt | null;
  readonly matterRecord: MatterRecord;
  readonly model: RightModel | null;

  /**
   * 区内の連番、順位、受付、登記事項を保持する。
   * @param id 区内の連番。
   * @param rankLocation 主登記からこの行までの順位。
   * @param row 原文を含む権利部の行。
   * @param rank 順位番号欄の解析結果。
   * 目的欄の接続がない間、model は null。
   */
  constructor(
    readonly id: number,
    readonly rankLocation: readonly string[],
    readonly row: RightTableRow,
    readonly rank: Rank,
  ) {
    this.receipt = parseReceipt(row.receipt);
    this.matterRecord = row.matterRecord;
    this.model = null;
  }

  /** 主登記からこの行までの順位をつなぎ、区内で使う順位 ID を返す。 */
  createId(): string {
    return this.rankLocation.join("-");
  }
}
