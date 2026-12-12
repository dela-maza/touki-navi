import { ActionType } from '../../../object/right/constants/ActionType'
import type { TransferTarget } from '../../../object/right/ownership/purpose/transfer/TransferTargetType'
import { RightType } from '../../../object/right/constants/RightType'
import { SectionType } from '../../../section/SectionType'
import type { RightSection } from '../../../section/right/RightSection'
import { HOLDER_CHANGE_PATTERN, OWNERSHIP_PATTERN, RANK_SPECIFIER_PATTERN, SHARE_PATTERN } from './constants'
import type { RankSpecifier } from './rankSpecifier/RankSpecifierType'

export type PurposeTag =
  | { readonly kind: 'right'; readonly value: RightType }
  | { readonly kind: 'action'; readonly value: ActionType }

/** 登記の目的欄から読み取った情報。 */
export type PurposeDetails =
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

/** 登記の目的欄。解釈できない目的も原文のまま保持する。 */
export class Purpose {
  private constructor(readonly details: PurposeDetails) {}

  static fromText(originalText: string): Purpose {
    const details: PurposeDetails =
      Purpose.parseTransferPurpose(originalText) ??
      Purpose.parseHolderChangePurpose(originalText) ??
      { originalText, action: null }

    return new Purpose(details)
  }

  get originalText(): string {
    return this.details.originalText
  }

  get action(): PurposeDetails['action'] {
    return this.details.action
  }

  isEstablishment(): boolean {
    const text = this.originalText.replace(/[\s↩]/g, '')
    return text.endsWith(ActionType.ESTABLISHMENT)
  }

  /** 目的欄から、権利の種類と登記の動作をタグにする。 */
  getTags(sectionType: RightSection['sectionType']): PurposeTag[] {
    const text = this.originalText

    // 抹消は他の語が含まれていても、権利や名変を判定しない。
    if (text.endsWith(ActionType.CANCELLATION)) {
      return [{ kind: 'action', value: ActionType.CANCELLATION }]
    }

    if (text.includes('登記名義人')) {
      if (text.includes(ActionType.CORRECTION)) {
        return [{ kind: 'action', value: ActionType.HOLDER_CORRECTION }]
      }
      if (text.includes(ActionType.CHANGE)) {
        return [{ kind: 'action', value: ActionType.HOLDER_CHANGE }]
      }
    }

    if (sectionType === SectionType.KOU_RIGHT) {
      const isOwnership =
        text.includes(RightType.OWNERSHIP) || text.includes('持分')
      const action = [ActionType.TRANSFER, ActionType.PRESERVATION, ActionType.CORRECTION].find(
        (value) => text.includes(value)
      )

      return isOwnership && action
        ? [
            { kind: 'right', value: RightType.OWNERSHIP },
            { kind: 'action', value: action },
          ]
        : []
    }

    // 「根抵当権」は「抵当権」も含むため、長い権利名を先に調べる。
    const right = [RightType.REVOLVING_MORTGAGE, RightType.MORTGAGE, RightType.PLEDGE]
      .find((value) => text.includes(value))
    const action = [ActionType.ESTABLISHMENT, ActionType.CHANGE, ActionType.CORRECTION]
      .find((value) => text.includes(value))

    return right && action
      ? [
          { kind: 'right', value: right },
          { kind: 'action', value: action },
        ]
      : []
  }

  /** 所有権・持分の移転を読み取る。 */
  private static parseTransferPurpose(
    originalText: string,
  ): Extract<PurposeDetails, { action: typeof ActionType.TRANSFER }> | null {
    const ownershipMatch = originalText.match(OWNERSHIP_PATTERN)
    if (ownershipMatch) {
      return {
        originalText,
        target: {
          subject: '所有権',
          targets: ['所有者'],
          statedScope: ownershipMatch.groups?.scope ? '一部' : null,
          rankSpecifier: null,
        },
        action: ActionType.TRANSFER,
      }
    }

    /** 甲区の共有者 */
    const match = originalText.match(SHARE_PATTERN)
    if (!match) return null

    const { targetsText, scope, rankSpecifierText } = match.groups ?? {}
    if (!targetsText) return null

    const targets = targetsText.split('、') // 「、」で分割して複数の共有者を取得する。
    if (targets.some((target) => target.length === 0)) return null
    const rankSpecifier = rankSpecifierText
      ? Purpose.parseRankSpecifier(rankSpecifierText)
      : null
    if (rankSpecifierText && !rankSpecifier) return null

    return {
      originalText,
      target: {
        subject: '持分',
        targets,
        statedScope: scope === '全部' || scope === '一部' ? scope : null,
        rankSpecifier,
      },
      action: ActionType.TRANSFER,
    }
  }

  /** 対象順位番号と名義人の変更・更正の別を読み取る。 */
  private static parseHolderChangePurpose(
    originalText: string,
  ): Extract<PurposeDetails, { targetRankNumber: string }> | null {
    const match = originalText.match(HOLDER_CHANGE_PATTERN)
    if (!match) return null

    // 抹消は別概念。末尾の動作から変更と更正を区別する。
    if (originalText.includes(ActionType.CANCELLATION)) return null
    const action = originalText.endsWith(ActionType.CORRECTION)
      ? ActionType.HOLDER_CORRECTION
      : originalText.endsWith(ActionType.CHANGE)
        ? ActionType.HOLDER_CHANGE
        : null
    if (action === null) return null

    return { originalText, targetRankNumber: match[1], action }
  }

  /** 「順位２０番、２１番で登記した持分一部」を順位指定の構造へ分ける。 */
  private static parseRankSpecifier(originalText: string): RankSpecifier | null {
    // 目的欄から渡されるときは括弧の内側だけだが、括弧付きの原文も受け付ける。
    const text = originalText.startsWith('（') && originalText.endsWith('）')
      ? originalText.slice(1, -1)
      : originalText
    const match = text.match(RANK_SPECIFIER_PATTERN)
    if (!match?.groups) return null

    const { section, numbers, scope } = match.groups
    return {
      originalText,
      statedSection: section === '甲区' || section === '乙区' ? section : null,
      rankNumbers: numbers.split('、').map((number) => number.slice(0, -1)),
      statedScope: scope === '一部' ? '一部' : null,
    }
  }
}
