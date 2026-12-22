import { hasCancellationMark } from "../../../../../shared/text/hasCancellationMark";
import { removeSpaces } from "../../../../../shared/text/removeSpaces";
import type { HolderChange } from "../holder-change/HolderChange";
import { HolderLocationType, HolderNameType } from "../holder-change/holderChangeLabels";
import type { RightModel } from "../model/RightModel";
import type { RegisteredHolder } from "../registered-person/RegisteredHolder";
import type { RightRegistration } from "./RightRegistration";

/** 指定行の名義人に後続の名変を反映する。権利モデルや所属先がなければ null。 */
export function resolveValidHolders(
  registration: RightRegistration,
  itemId: number,
): readonly RegisteredHolder[] | null {
  const item = registration.getItemById(itemId);
  if (item?.model?.kind !== "right") return null;

  const blockItems = registration.blockIndex.getBlockItems(
    itemId,
    registration.rows,
  );
  if (blockItems === null) return null;

  const models = blockItems.map((item) => item.model);
  const changes = collectBlockHolderChanges(models);

  // item.model.valueは、Right || HolderChange のどちらかで、ここでは Right であることが保証されている。
  return item.model.value.registeredHolders.map((holder) => {
    // 氏名・住所のどちらを探す場合も、照合には起点行の氏名・名称を使う。
    const name = hasCancellationMark(holder.name)
      ? findHolderChangeValue(changes, holder.name, "name")
      : holder.name;
    const address = hasCancellationMark(holder.address)
      ? findHolderChangeValue(changes, holder.name, "address")
      : holder.address;

    if (name === null || address === null) {
      const field = name === null ? "氏名・名称" : "住所";
      throw new Error(`登記行 ${itemId} の名義人の${field}を解決できません。`);
    }

    return { ...holder, name, address };
  });
}

/** 登記順に並んだブロック内のモデルから、名変だけを新しい順に集める。 */
export function collectBlockHolderChanges(
  models: readonly (RightModel | null)[],
): HolderChange[] {
  const changes: HolderChange[] = [];

  for (const model of [...models].reverse()) {
    if (model?.kind === "holderChange") {
      changes.push(model.value);
    }
  }

  return changes;
}

export type HolderChangeField = 'name' | 'address'

/** 新しい順の名変から、対象者名を優先して変更後の氏名または住所を探す。 */
export function findHolderChangeValue(
  changes: readonly HolderChange[],
  item: string,
  field: HolderChangeField,
): string | null {
  const personName = normalizeForMatching(item)

  // １回目: 項目名に対象者の名前が記された変更。
  for (const change of changes) {
    if (!normalizeForMatching(change.item).includes(personName)) continue
    if (isCurrentValue(change[field])) return change[field]
  }

  // ２回目: 対象者名のない「住所」「氏名住所」などの項目。
  for (const change of changes) {
    if (!isGenericFieldItem(change.item, field)) continue
    if (isCurrentValue(change[field])) return change[field]
  }

  return null
}

function normalizeForMatching(text: string): string {
  return removeSpaces(text).replaceAll('_', '')
}

/** 値があり、下線が付いていなければ true を返す。 */
function isCurrentValue(value: string | null): value is string {
  return value !== null && !hasCancellationMark(value)
}

/** 他の名義人を指定する項目を、２回目の検索で拾わない。 */
function isGenericFieldItem(item: string, field: HolderChangeField): boolean {
  const normalized = normalizeForMatching(item)
  if (/所有者|共有者|抵当権者|根抵当権者|質権者/.test(normalized)) return false
  const types = field === 'address' ? HolderLocationType : HolderNameType
  return Object.values(types).some((type) => normalized.includes(type))
}
