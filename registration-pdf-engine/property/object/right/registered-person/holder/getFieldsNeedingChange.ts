import type { RegisteredHolder } from './RegisteredHolder'

export type HolderField = 'address' | 'name'

/** 下線が残る氏名・住所を、変更登記で確認すべき項目として返す。 */
export function getFieldsNeedingChange(holder: RegisteredHolder): HolderField[] {
  const fields: HolderField[] = []
  if (holder.address.includes('_')) fields.push('address')
  if (holder.name.includes('_')) fields.push('name')
  return fields
}
