import type { RightRegistrationRow } from "./RightRegistrationRow";
import type { RightRegistrationItem } from "./RightRegistrationItem";
import { compareReceipts } from "./receipt/sortReceipts";

/** 区分を失わずに甲区・乙区の行を一つの受付順へ並べた要素。 */
export type SectionedRightRegistrationRow = {
  readonly sectionType: RightRegistrationRow["sectionType"];
  readonly row: RightRegistrationItem;
};

/** 甲区・乙区を合わせて受付順に並べる。受付を読めない行は末尾に残す。 */
export function sortRowsByReceipt(
  registrations: readonly RightRegistrationRow[],
): readonly SectionedRightRegistrationRow[] {
  const combined = registrations.flatMap((registration) =>
    registration.rows.map((row) => ({
      sectionType: registration.sectionType,
      row,
    })),
  );

  combined.sort((a, b) => {
    const aReceipt = a.row.receipt;
    const bReceipt = b.row.receipt;
    if (aReceipt === null) return bReceipt === null ? 0 : 1;
    if (bReceipt === null) return -1;
    return compareReceipts(aReceipt, bReceipt);
  });

  return combined;
}
