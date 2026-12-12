import { ActionType } from "../constants/ActionType";
import { RightType } from "../constants/RightType";
import { OwnershipRight } from "../../../right/ownership/OwnershipRight";
import type { RightRegistrationRow } from "../../../right/record/RightRegistration";

/**
 * 現在の甲区から、単独所有なら true、共有なら false を返す。
 * 所有形態を読み取れる行がなければ null とし、人数や持分から推測しない。
 */
export function isSoleOwnership(
  rows: readonly RightRegistrationRow[]
): boolean | null {
  // 後の登記ほど新しいので、配列を変更せず末尾から調べる。
  for (let index = rows.length - 1; index >= 0; index--) {
    const row = rows[index];

    // 順位番号欄に下線がある行は、現在有効な記載として採用しない。
    if (row.isCanceled) continue;

    const isOwnership = row.tags.some(
      (tag) => tag.kind === "right" && tag.value === RightType.OWNERSHIP
    );
    const isCorrection = row.tags.some(
      (tag) => tag.kind === "action" && tag.value === ActionType.CORRECTION
    );

    // 保存・移転は所有権の起点判定、更正は action タグで拾う。
    // 名変や処分の制限は、所有形態を決める行として扱わない。
    if (!isOwnership || (!OwnershipRight.isOwnershipStartingRow(row) && !isCorrection)) continue;

    const records = row.matter.records;
    const hasOwner = Object.hasOwn(records, "所有者");
    const hasCoOwner = Object.hasOwn(records, "共有者");

    // 「所有者」「共有者」は項目名の完全一致で調べる。
    // 「共有者奥珠紀の住所」のような名変の項目は対象にしない。
    if (hasOwner && hasCoOwner) return null;
    if (hasOwner) return true;
    if (hasCoOwner) return false;

    // 名義人の項目がない更正なら、前の登記を探す。
  }

  return null;
}
