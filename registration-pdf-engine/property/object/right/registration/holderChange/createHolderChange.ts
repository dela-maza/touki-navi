import type { RightTableRow } from "../../../../section/right/RightTableRow";
import { createMatterItems } from "../matters/MatterItem";
import { parseHolderChangePurpose } from "../purpose/kou/parseHolderChangePurpose";
import { detectRankType } from "../rank/detectRankType";
import { RankType } from "../rank/RankType";
import { parseReceipt } from "../receipt/parseReceipt";
import type { HolderChange } from "./HolderChange";

/** 甲区の付記行から、名義人の変更・更正登記の骨格を作る。 */
export function createHolderChangeRegistration(
  row: RightTableRow
): HolderChange | null {
  const rankType: RankType | null = detectRankType(row.rankNumber);
  if (rankType === null || rankType === "主登記") return null;

  const purpose = parseHolderChangePurpose(row.registrationPurpose);
  const receipt = parseReceipt(row.receipt);
  if (purpose === null || receipt === null) return null;

  return {
    rankType,
    purpose,
    receipt,
    matters: createMatterItems(row.rightHolderAndOtherMatters),
    targetHolderIds: null,
  };
}
