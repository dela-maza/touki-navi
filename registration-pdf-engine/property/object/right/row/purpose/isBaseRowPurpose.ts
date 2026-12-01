import { SectionType } from '../../../../section/SectionType'
import type { RightSection } from '../../../../section/right/RightSection'
import { ActionType } from '../../constants/ActionType'
import type { Purpose } from './Purpose'

/** 目的欄から、この行が権利オブジェクトの基点となるかを甲区・乙区別に判定する。 */
export function isBaseRowPurpose(
  purpose: Purpose,
  sectionType: RightSection['sectionType'],
): boolean {
  const text = purpose.originalText.replace(/[\s↩]/g, '')

  if (sectionType === SectionType.KOU_RIGHT) {
    // 所有権は保存・移転の各行を起点にする。所有権の「設定」はない。
    // 単有判定で isBaseRow を見ると、所有権移転も候補に含まれる。
    return text.endsWith(ActionType.PRESERVATION) ||
      text.endsWith(ActionType.TRANSFER)
  }

  // 乙区は設定で権利を作る。付記で設定された権利も起点になり得る。
  return text.endsWith(ActionType.PRESERVATION) ||
    text.endsWith(ActionType.ESTABLISHMENT)
}
