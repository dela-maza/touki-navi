import type { RightType } from './constants/RightType'

/** 登記された権利の種類ごとの情報を表す基底クラス。 */
export abstract class Right {
  abstract readonly kind: RightType
}
