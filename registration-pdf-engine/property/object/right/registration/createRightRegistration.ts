import type { RightSection } from "../../../physical/section/right/RightSection";
import { RightRegistrationRow } from "./RightRegistrationRow";

/** 甲区または乙区の登記行を組み立てる。 */
export function createRightRegistration(
  section: RightSection,
): RightRegistrationRow | null {
  return RightRegistrationRow.fromSection(section);
}
