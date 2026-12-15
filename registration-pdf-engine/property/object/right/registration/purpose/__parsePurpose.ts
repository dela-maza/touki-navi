import type { RightSection } from '../../../../physical/section/right/RightSection'
import type { Rank } from '../rank/Rank'
import { Purpose } from './Purpose'

/** 旧API。目的欄・甲区と乙区の別・順位から読み取った情報を返す。 */
export function parsePurpose(
  originalText: string,
  sectionType: RightSection['sectionType'],
  rank: Rank,
): Purpose {
  return Purpose.fromText(originalText, sectionType, rank)
}
