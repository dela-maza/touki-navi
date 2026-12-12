import { SectionType } from "../../section/SectionType";
import { OwnershipRight } from "../../right/ownership/OwnershipRight";
import type { RightRegistration, RightRegistrationRow } from "../../right/record/RightRegistration";
import type { RegisteredHolder } from "./registered-person/RegisteredHolder";
import { createRegisteredHolder } from "./registered-person/createRegisteredHolder";
import { extractDescendants } from "../../right/record/rowRelations";
import { createHolderChanges } from "./holder-change/createHolderChanges";
import { findHolderChangeValue } from "./holder-change/findHolderChangeValue";
import { HolderChange } from "./holder-change/HolderChange";

const HOLDER_ITEMS = [
  "所有者",
  "共有者",
  "抵当権者",
  "根抵当権者",
  "質権者",
] as const;

/** 一つの権利の起点行と、その行に記載された一人の名義人。 */
export type RegistrationEntry = {
  readonly row: RightRegistrationRow;
  readonly holder: RegisteredHolder | null;
};

/** 起点行から名義人を一人ずつ取り出し、各Entryを変更処理へ渡す。 */
export function createRegistrationEntries(
  registration: RightRegistration
): RegistrationEntry[] {
  const { sectionType, rows } = registration;
  const baseRows = rows.filter((row) => row.isBase(sectionType));
  const holderRows = sectionType === SectionType.KOU_RIGHT
    ? baseRows.filter(OwnershipRight.isOwnershipStartingRow)
    : baseRows;
  const entries = holderRows.flatMap(createEntriesFromRow);

  return entries.map((entry) => applyChanges(entry, registration));
}

/** 一行に共有者が複数いれば、一人につき一つのEntryを作る。 */
function createEntriesFromRow(row: RightRegistrationRow): RegistrationEntry[] {
  const holders = createHolders(row);
  if (holders === null) return [{ row, holder: null }];
  return holders.map((holder) => ({
    row,
    holder: {
      ...holder,
      // Entryは利用側の値なので、持分表記の外側にある物理字下げを除く。
      share: holder.share === null
        ? null
        : { ...holder.share, originalText: holder.share.originalText.trim() },
    },
  }));
}

type HolderField = 'address' | 'name'

/** 下線が残る氏名・住所を、変更登記で確認すべき項目として返す。 */
function getFieldsNeedingChange(holder: RegisteredHolder): HolderField[] {
  const fields: HolderField[] = []
  if (holder.address.includes('_')) fields.push('address')
  if (holder.name.includes('_')) fields.push('name')
  return fields
}

/** 下線のある氏名・住所を、起点行の子孫に記された名変で更新する。 */
function applyChanges(
  entry: RegistrationEntry,
  registration: RightRegistration
): RegistrationEntry {
  if (entry.holder === null) return entry;

  const fields: HolderField[] = getFieldsNeedingChange(entry.holder);
  if (fields.length === 0) return entry;

  //  起点行の子孫に記された名変を探す。
  const id = registration.getRowId(entry.row);
  if (id === null) return entry;
  const descendants = extractDescendants(registration, id);
  //  小孫の名変内容をHolderChangeに変換する。
  const changes: HolderChange[] = createHolderChanges(descendants);

  // 必要な項目だけを検索する。見つからなければ下線付きの原文を残す。
  const name = fields.includes("name")
    ? findHolderChangeValue(changes, entry.holder.name, "name")
    : null;
  const address = fields.includes("address")
    ? findHolderChangeValue(changes, entry.holder.name, "address")
    : null;

  return {
    row: entry.row,
    holder: {
      ...entry.holder,
      name: name ?? entry.holder.name,
      address: address ?? entry.holder.address,
    },
  };
}

/** 一行の事項欄から、名義人の記載を探して人物ごとに分ける。 */
function createHolders(row: RightRegistrationRow): RegisteredHolder[] | null {
  const holderText = HOLDER_ITEMS.map((item) => row.matter.records[item]).find(
    (value) => value !== undefined
  );

  return holderText === undefined ? null : createRegisteredHolder(holderText);
}
