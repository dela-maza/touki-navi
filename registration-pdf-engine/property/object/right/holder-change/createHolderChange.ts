import type { MatterRecord } from "../../../physical/section/right/MatterRecord";
import type { RightTableRow } from "../../../physical/section/right/RightTableRow";
import { createRegisteredHolder } from "../registered-person/createRegisteredHolder";
import { HolderLocationType, HolderNameType } from "./holderChangeLabels";
import { removeSpaces } from "../../../../../shared/text/removeSpaces";
import { parseHolderChangePurpose } from "./purpose/parseHolderChangePurpose";
import { Rank } from "../registration/rank/Rank";
import type { HolderChangeValues } from "./HolderChange";

/** 付記行の事項欄から、原因・一人分の名義人情報・残りの項目を取り出す。 */
export function createHolderChange(row: RightTableRow): HolderChangeValues | null {
  const rank = Rank.fromText(row.rankNumber);
  if (rank === null || rank.isMain) return null;

  if (parseHolderChangePurpose(row.registrationPurpose) === null) return null;

  return readHolderChangeValues(row.matterRecord);
}

/** 登記事項欄から原因と名義人の変更後の値を読む。読み取れなければ null。 */
export function readHolderChangeValues(
  matterRecord: MatterRecord,
): HolderChangeValues | null {
  const entries = Object.entries(matterRecord.records).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string",
  );
  if (entries.length < 2) return null;

  const [causeLabel, cause] = entries[0]; // 要素１：原因
  const [holderLabel, holderText] = entries[1]; // 要素２：名義人の住所または氏名
  if (causeLabel !== "原因") return null;

  const hasAddress = Object.values(HolderLocationType).some((type) =>
    holderLabel.includes(type),
  );
  const hasName = Object.values(HolderNameType).some((type) =>
    holderLabel.includes(type),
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
