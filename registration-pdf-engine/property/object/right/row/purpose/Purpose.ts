import { ActionType } from '../../constants/ActionType'
import type { TransferTarget } from '../../ownership/purpose/transfer/TransferTargetType'

/** 登記の目的欄。解釈できない目的も原文のまま保持する。 */
export type Purpose =
  | {
      readonly originalText: string
      readonly action: typeof ActionType.TRANSFER
      readonly target: TransferTarget
    }
  | {
      readonly originalText: string
      readonly action:
        | typeof ActionType.HOLDER_CHANGE
        | typeof ActionType.HOLDER_CORRECTION
      /** 「３７番登記名義人…」の３７。 */
      readonly targetRankNumber: string
    }
  | {
      readonly originalText: string
      readonly action: null
    }
