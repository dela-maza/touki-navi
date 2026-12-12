import { ActionType } from '../../../constants/ActionType'
import { Purpose, type PurposeDetails } from '../../../../../right/record/purpose/Purpose'

/** 旧API。移転の目的欄から読み取った情報を返す。 */
export function parseTransferPurpose(
  originalText: string,
): Extract<PurposeDetails, { action: typeof ActionType.TRANSFER }> | null {
  const details = Purpose.fromText(originalText).details
  return details.action === ActionType.TRANSFER ? details : null
}
