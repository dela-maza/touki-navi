import type { RightSection } from '../../../section/right/RightSection'
import { createRightRegistrationRow } from './createRightRegistrationRow'
import type { RightRegistration } from './RightRegistration'
import type { RightRegistrationRow } from './RightRegistrationRow'
import { RankType } from './rank/RankType'

/** 権利部の Section を上から読み、区分と現在の主登記を引き継いで作る。 */
export function createRightRegistration(
  section: RightSection,
): RightRegistration | null {
  const rows: RightRegistrationRow[] = []
  const usedIds = new Set<string>()
  let currentMainNumber: string | null = null

  for (const sourceRow of section.tableFrame.rows) {
    // 移記の注記など、順位番号のない余白行は登記行オブジェクトにしない。
    if (
      sourceRow.rankNumber.trim() === '' &&
      (sourceRow.registrationPurpose === '[margin]' ||
        sourceRow.registrationPurpose === '[deletedMargin]')
    ) {
      continue
    }

    const row = createRightRegistrationRow(
      sourceRow,
      currentMainNumber,
      section.sectionType,
    )
    if (row === null || usedIds.has(row.id)) return null

    rows.push(row)
    usedIds.add(row.id)

    if (row.rank.items[0].type === RankType.MAIN) {
      currentMainNumber = row.id
    }
  }

  return { sectionType: section.sectionType, rows }
}
