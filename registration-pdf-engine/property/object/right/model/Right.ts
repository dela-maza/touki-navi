import type { RightType } from '../constants/RightType'
import type { RegisteredHolder } from '../registered-person/RegisteredHolder'

/** 登記された権利の種類ごとの情報を表す基底クラス。 */
export abstract class Right {
  abstract readonly kind: RightType
  readonly registeredHolders: readonly RegisteredHolder[]

  protected constructor(registeredHolders: readonly RegisteredHolder[]) {
    this.registeredHolders = [...registeredHolders]
  }
}
