import { ActionType } from '../constants/ActionType'
import type { RightRegistrationRow } from '../../../right/record/RightRegistration'
import { createHolderChange } from './createHolderChange'
import type { HolderChange } from './HolderChange'

/** 子孫行の名変だけを、新しい登記から順に解析する。 */
export function createHolderChanges(rows: readonly RightRegistrationRow[]): HolderChange[] {
  const changes: HolderChange[] = []

  for (const row of [...rows].reverse()) {
    const isHolderChange = row.tags.some((tag) =>
      tag.kind === 'action' &&
      (tag.value === ActionType.HOLDER_CHANGE || tag.value === ActionType.HOLDER_CORRECTION)
    )
    if (!isHolderChange) continue

    const change = createHolderChange(row.row)
    if (change !== null) changes.push(change)
  }

  return changes
}
