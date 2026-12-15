import { findRowById, type RightRegistration, type RightRegistrationRow } from './RightRegistration'

/** 階層型の行 ID から直近の親 ID を返す。主登記には親がない。 */
export function getParentRowID(id: string): string | null {
  const separatorIndex = id.lastIndexOf('-')
  return separatorIndex === -1 ? null : id.slice(0, separatorIndex)
}

/** 直近の親行を返す。主登記や親行が見つからない場合は null。 */
export function findParentRow(
  registration: RightRegistration,
  childId: string,
): RightRegistrationRow | null {
  const parentId = getParentRowID(childId)
  return parentId === null ? null : findRowById(registration, parentId)
}

/** 指定した行の直下の子だけを取り出す。 */
export function extractChildren(
  registration: RightRegistration,
  parentId: string,
): readonly RightRegistrationRow[] {
  const prefix = `${parentId}-`
  return registration.rows.filter((row) => {
    const id = registration.getRowId(row)
    return id !== null && id.startsWith(prefix) && !id.slice(prefix.length).includes('-')
  })
}

/** 指定した行の子・孫以下を、登記簿に現れた順で返す。指定行自身は含めない。 */
export function extractDescendants(
  registration: RightRegistration,
  parentId: string,
): readonly RightRegistrationRow[] {
  const prefix = `${parentId}-`
  return registration.rows.filter((row) => registration.getRowId(row)?.startsWith(prefix))
}
