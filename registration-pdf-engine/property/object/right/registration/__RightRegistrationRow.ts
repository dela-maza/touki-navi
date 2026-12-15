import type { RightTableRow } from "../../../physical/section/right/RightTableRow";
import type { MatterRecord } from "../../../physical/section/right/MatterRecord";
import type { Purpose } from "./purpose/Purpose";
import type { PurposeTag } from "./purpose/getPurposeTags";
import type { Rank } from "./rank/Rank";
import type { Receipt } from "./receipt/Receipt";

/** 権利部の一行。原文と、各列から読み取った情報を対応させる。 */
export type RightRegistrationRow = {
  readonly id: string;
  readonly row: RightTableRow;
  readonly rank: Rank;
  /** 順位番号欄の原文に下線記号があるか。 */
  readonly isCanceled: boolean;
  readonly purpose: Purpose;
  /** 登記の目的から読み取った権利の種類と動作。 */
  readonly tags: readonly PurposeTag[];
  /** この行を起点とする権利オブジェクトを作るか。 */
  readonly createsRight: boolean;
  readonly receipt: Receipt | null;
  readonly matter: MatterRecord;
};
