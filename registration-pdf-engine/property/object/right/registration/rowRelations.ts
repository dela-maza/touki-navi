import type { RightRegistration } from "./RightRegistration";
import type { RightRegistrationItem } from "./RightRegistrationItem";

/** 指定した順位の位置から直近の親の位置を返す。主登記なら null。 */
export function getParentRankLocation(rankLocation: string): string | null {
  const separatorIndex = rankLocation.lastIndexOf("-");
  return separatorIndex === -1 ? null : rankLocation.slice(0, separatorIndex);
}

/** 直近の親行を返す。主登記や親行が見つからない場合は null。 */
export function findParentRow(
  registration: RightRegistration,
  childRankLocation: string,
): RightRegistrationItem | null {
  const parentRankLocation = getParentRankLocation(childRankLocation);
  if (parentRankLocation === null) return null;

  return (
    registration.rows.find((row) => row.createId() === parentRankLocation) ??
    null
  );
}

/** 指定した順位の位置から直下の付記行を取り出す。 */
export function extractChildren(
  registration: RightRegistration,
  parentRankLocation: string,
): readonly RightRegistrationItem[] {
  const prefix = `${parentRankLocation}-`;
  return registration.rows.filter((row) => {
    const rankId = row.createId();
    return (
      rankId.startsWith(prefix) && !rankId.slice(prefix.length).includes("-")
    );
  });
}

/** 指定した順位の位置に属する子孫を登記簿の順に返す。 */
export function extractDescendants(
  registration: RightRegistration,
  parentRankLocation: string,
): readonly RightRegistrationItem[] {
  const prefix = `${parentRankLocation}-`;
  return registration.rows.filter((row) => row.createId().startsWith(prefix));
}
