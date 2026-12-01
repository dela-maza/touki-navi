import type { RightTableRow } from "../../../section/right/RightTableRow";
import { createRegisteredHolder } from "../registered-person/holder/createRegisteredHolder";
import { HolderLocationType } from "../registered-person/HolderLocationType";
import { HolderNameType } from "../registered-person/HolderNameType";
import { removeSpaces } from "../../../../../shared/text/removeSpaces";
import { parsePurpose } from "../row/purpose/parsePurpose";
import { parseRank } from "../row/rank/parseRank";
import { RankType } from "../row/rank/RankType";
import type { HolderChange } from "./HolderChange";
import type { Purpose } from "../row/purpose/Purpose";

/** 付記行の事項欄から、原因・一人分の名義人情報・残りの項目を取り出す。 */
export function createHolderChange(row: RightTableRow): HolderChange | null {
  const rank = parseRank(row.rankNumber);
  if (rank === null) return null;
  const rankType = rank.items[rank.items.length - 1].type;
  if (rankType === RankType.MAIN) return null;

  const purpose: Purpose = parsePurpose(row.registrationPurpose);
  if (
    (purpose.action !== "登記名義人変更" &&
      purpose.action !== "登記名義人更正")
  )
    return null;

  const entries = Object.entries(row.matter.records).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string"
  );
  if (entries.length < 2) return null;

  const [causeLabel, cause] = entries[0]; // 要素１：原因
  const [holderLabel, holderText] = entries[1]; // 要素２：名義人の住所または氏名
  if (causeLabel !== "原因") return null;

  const hasAddress = Object.values(HolderLocationType).some((type) =>
    holderLabel.includes(type)
  );
  const hasName = Object.values(HolderNameType).some((type) =>
    holderLabel.includes(type)
  );
  if (!hasAddress && !hasName) return null;

  // 住所と氏名の両方がある場合は、createRegisteredHolderで解析する。
  let address: string | null = null;
  let name: string | null = null;
  if (hasAddress && hasName) {
    const holders = createRegisteredHolder(holderText);
    if (holders?.length !== 1) return null;
    address = holders[0].address;
    name = holders[0].name;
  } else {
    const value = removeSpaces(holderText).replace(/[↩\r\n]/g, "");
    if (!value) return null;
    if (hasAddress) address = value;
    if (hasName) name = value;
  }

  return {
    cause,
    item: holderLabel,
    address,
    name,
    remains: Object.fromEntries(entries.slice(2)),
  };
}
