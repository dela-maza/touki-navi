import { removeSpaces } from '../../../../../shared/text/removeSpaces'
import { CorporateTypes } from './CorporateType'
import type { Person } from './Person'
import { splitAddressThenName, type NameAndAddress } from './splitNameAndAddress'

/** 字下げ・文字間空白・物理改行を取り除く。下線は変更の追跡に使うため残す。 */
function normalizePersonText(text: string): string {
  return removeSpaces(text).replace(/[↩\r\n]/g, '')
}

/** 住所と氏名の原文、または両方を含む一つの文字列から個人・法人を作る。 */
export function createPerson(input: string | NameAndAddress): Person | null {
  const parts = typeof input === 'string' ? splitAddressThenName(input) : input
  if (parts === null) return null

  const name = normalizePersonText(parts.nameRaw)
  const address = normalizePersonText(parts.addressRaw)
  if (!name || !address) return null

  const id = crypto.randomUUID()
  const kind = CorporateTypes.some((type) => name.includes(type)) ? 'corporate' : 'individual'
  return kind === 'corporate'
    ? { id, kind, name, address, companyCorporateNumber: null }
    : { id, kind, name, address }
}
