import { ActionType } from '../../../../constants/ActionType'
import type { ParsedKouPurpose } from './ParsedKouPurpose'

const OWNERSHIP_PATTERN = /^所有権(一部)?(.+)$/
const SHARE_PATTERN = /^(.+?)持分(全部|一部)?(?:（(.+?)）)?(.+)$/

/** 原文の末尾が既知の登記類型であることを確認し、型を絞る。 */
function isActionType(text: string): text is ActionType {
  return Object.values(ActionType).some((action) => action === text)
}

/**
 * 甲区の目的を、所有権・持分の対象表記、明記された範囲、行為・処分に分ける。
 * その組み合わせが法的に妥当かは、この段階では判定しない。
 */
export function parseKouPurpose(originalText: string): ParsedKouPurpose | null {
  const ownershipMatch = originalText.match(OWNERSHIP_PATTERN)
  if (ownershipMatch) {
    const actionText = ownershipMatch[2]
    if (!isActionType(actionText)) return null

    return {
      originalText,
      subject: '所有権',
      targets: ['所有者'],
      statedScope: ownershipMatch[1] ? '一部' : null,
      sourceShareText: null,
      action: actionText,
    }
  }

  const shareMatch = originalText.match(SHARE_PATTERN)
  if (!shareMatch) return null

  const targets = shareMatch[1].split('、')
  const actionText = shareMatch[4]
  if (
    targets.some((target) => target.length === 0) ||
    !isActionType(actionText)
  ) {
    return null
  }

  return {
    originalText,
    subject: '持分',
    targets,
    statedScope: (shareMatch[2] as '全部' | '一部' | undefined) ?? null,
    sourceShareText: shareMatch[3] ?? null,
    action: actionText,
  }
}
