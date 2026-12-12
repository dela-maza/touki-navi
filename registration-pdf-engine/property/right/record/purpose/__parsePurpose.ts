import { Purpose, type PurposeDetails } from './Purpose'

/** 旧API。目的欄から読み取った情報を返す。 */
export function parsePurpose(originalText: string): PurposeDetails {
  return Purpose.fromText(originalText).details
}
