import { ActionType } from "../../../constants/ActionType";
import { parseRankSpecifier } from "../../../row/purpose/rankSpecifier/parseRankSpecifier";
import type { Purpose } from "../../../row/purpose/Purpose";

const OWNERSHIP_PATTERN = /^所有権(?<scope>一部)?(?<action>移転)$/;
const SHARE_PATTERN =
  /^(?<targetsText>.+?)持分(?<scope>全部|一部)?(?:（(?<rankSpecifierText>.+?)）)?(?<action>移転)$/;

/** 甲区の所有者 */
export function parseTransferPurpose(
  originalText: string
): Extract<Purpose, { action: typeof ActionType.TRANSFER }> | null {
  const ownershipMatch = originalText.match(OWNERSHIP_PATTERN);
  if (ownershipMatch) {
    return {
      originalText,
      target: {
        subject: "所有権",
        targets: ["所有者"],
        statedScope: ownershipMatch.groups?.scope ? "一部" : null,
        rankSpecifier: null,
      },
      action: ActionType.TRANSFER,
    };
  }

  /** 甲区の共有者 */
  const match = originalText.match(SHARE_PATTERN);
  if (!match) return null;

  const { targetsText, scope, rankSpecifierText } = match.groups ?? {};
  if (!targetsText) return null;

  const targets = targetsText.split("、"); // 「、」で分割して複数の共有者を取得する。
  if (targets.some((target) => target.length === 0)) return null;
  const rankSpecifier = rankSpecifierText
    ? parseRankSpecifier(rankSpecifierText)
    : null;
  if (rankSpecifierText && !rankSpecifier) return null;

  return {
    originalText,
    target: {
      subject: "持分",
      targets,
      statedScope: scope === "全部" || scope === "一部" ? scope : null,
      rankSpecifier,
    },
    action: ActionType.TRANSFER,
  };
}
