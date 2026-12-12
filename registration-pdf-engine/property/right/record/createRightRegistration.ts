import type { RightSection } from '../../section/right/RightSection'
import { RightRegistration } from './RightRegistration'

/** 甲区または乙区の登記行を組み立てる。 */
export function createRightRegistration(
  section: RightSection,
): RightRegistration | null {
  return RightRegistration.fromSection(section)
}
