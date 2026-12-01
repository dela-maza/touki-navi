import type { RightRegistrationRow } from './RightRegistrationRow'
import type { RightSection } from '../../../section/right/RightSection'

/** 権利部の登記行を、登記簿に現れた順に保持する。 */
export type RightRegistration = {
  readonly sectionType: RightSection['sectionType']
  readonly rows: readonly RightRegistrationRow[]
}

/** 一つの甲区または乙区から ID に一致する登記行を探す。 */
export function findRowById(
  registration: RightRegistration,
  id: string,
): RightRegistrationRow | null {
  return registration.rows.find((row) => row.id === id) ?? null
}
