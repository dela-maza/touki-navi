import { removeSpaces } from '../../../../../shared/text/removeSpaces'
import { HolderLocationType } from '../registered-person/HolderLocationType'
import { HolderNameType } from '../registered-person/HolderNameType'
import type { HolderChange } from './HolderChange'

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

function isCurrentValue(value: string | null): value is string {
  return value !== null && !value.includes('_')
}

/** 他の名義人を指定する項目を、２回目の検索で拾わない。 */
function isGenericFieldItem(item: string, field: HolderChangeField): boolean {
  const normalized = normalizeForMatching(item)
  if (/所有者|共有者|抵当権者|根抵当権者|質権者/.test(normalized)) return false
  const types = field === 'address' ? HolderLocationType : HolderNameType
  return Object.values(types).some((type) => normalized.includes(type))
}
