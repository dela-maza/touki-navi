import type { Right } from '../Right'
import type { Cause } from '../registration/cause/Cause'

export type { RegisteredHolder } from '../../registered-holder/RegisteredHolder'
export type { Cause } from '../registration/cause/Cause'
export { Right } from '../Right'
export { OwnershipRight } from '../../ownership/OwnershipRight'

/** PDFの記載を解釈した後のモデル。PDF解析エンジンや画面表示には依存しない。 */
export type RightSection = '甲区' | '乙区'

export type Receipt = {
  readonly originalDate: string
  readonly dateKey: number
  readonly number: number
}

export type HolderChange =
  | {
      readonly kind: 'addressChange'
      readonly targetHolderIds: readonly string[]
      readonly newAddress: string
    }
  | {
      readonly kind: 'nameChange'
      readonly targetHolderIds: readonly string[]
      readonly newName: string
    }

/** 主登記も付記登記も同じ形で保持する。親 ID が null なら主登記。 */
export class RightRegistration {
  constructor(
    readonly id: string,
    readonly rankNumber: number,
    readonly appendixNumber: number | null,
    readonly parentRegistrationId: string | null,
    readonly purpose: string,
    readonly receipt: Receipt,
    readonly cause: Cause,
    readonly holderChange: HolderChange | null = null,
    readonly notes: readonly string[] = [],
  ) {}
}

/** 一つの主登記と、それに連なる何段でも深い付記登記。 */
export class RightBlock {
  readonly registrations: readonly RightRegistration[]
  readonly mainRegistration: RightRegistration

  constructor(
    readonly section: RightSection,
    registrations: readonly RightRegistration[],
    readonly sectionNotes: readonly string[] = [],
  ) {
    this.registrations = [...registrations]

    const byId = new Map(this.registrations.map((entry) => [entry.id, entry]))
    if (byId.size !== this.registrations.length) {
      throw new Error('権利ブロック内で登記IDが重複しています。')
    }

    const roots = this.registrations.filter((entry) => entry.parentRegistrationId === null)
    if (roots.length !== 1) {
      throw new Error('権利ブロックには主登記が１件必要です。')
    }
    this.mainRegistration = roots[0]

    for (const entry of this.registrations) {
      const visited = new Set<string>()
      let current = entry
      while (current.parentRegistrationId !== null) {
        if (visited.has(current.id)) {
          throw new Error(`登記「${entry.id}」の親子関係が循環しています。`)
        }
        visited.add(current.id)
        const parent = byId.get(current.parentRegistrationId)
        if (parent === undefined) {
          throw new Error(`登記「${current.id}」の親登記が見つかりません。`)
        }
        current = parent
      }
    }
  }

  /** 指定した登記を親とする、直下の付記登記だけを返す。孫以下は含めない。 */
  childrenOf(parentId: string): readonly RightRegistration[] {
    return this.registrations.filter((entry) => entry.parentRegistrationId === parentId)
  }
}

/** 積み木１個。権利ブロックと、それが扱う権利を組み合わせる。 */
export class Block<TRight extends Right> {
  constructor(
    readonly id: string,
    readonly rightBlock: RightBlock,
    readonly right: TRight,
  ) {}
}
