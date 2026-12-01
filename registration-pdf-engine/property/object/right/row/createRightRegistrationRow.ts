import type { RightTableRow } from "../../../section/right/RightTableRow";
import type { RightSection } from "../../../section/right/RightSection";
import { createRowID } from "./id/createRowID";
import { parsePurpose } from "./purpose/parsePurpose";
import { getPurposeTags } from "./purpose/getPurposeTags";
import { isBaseRowPurpose } from "./purpose/isBaseRowPurpose";
import { parseRank } from "./rank/parseRank";
import { parseReceipt } from "./receipt/parseReceipt";
import type { RightRegistrationRow } from "./RightRegistrationRow";

/** 原文の一行と現在の主登記番号から、四列の解析結果を持つ行を作る。 */
export function createRightRegistrationRow(
  row: RightTableRow,
  currentMainNumber: string | null,
  sectionType: RightSection["sectionType"]
): RightRegistrationRow | null {
  const rank = parseRank(row.rankNumber);
  if (rank === null) return null;

  const id = createRowID(rank, currentMainNumber);
  if (id === null) return null;

  const purpose = parsePurpose(row.registrationPurpose);

  return {
    id,
    row,
    rank,
    isCanceled: rank.originalText.includes("_"),
    purpose,
    tags: getPurposeTags(row.registrationPurpose, sectionType),
    createsRight: isBaseRowPurpose(purpose, sectionType),
    receipt: parseReceipt(row.receipt),
    matter: row.matter,
  };
}
