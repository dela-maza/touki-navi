import type { MouseEvent } from "react";
import type { RightSection } from "../../../../../../../registration-pdf-engine/property/physical/section/right/RightSection";
import { findRowById, type RightRegistration } from "../../../../../../../registration-pdf-engine/property/object/right/registration/RightRegistration";
import { SectionType } from "../../../../../../../registration-pdf-engine/property/physical/section/SectionType";
import type { SelectedRightRow } from "../../../../SelectedRightRow";
import { renderRegistrationCellText } from "../renderRegistrationCellText";
import { createRegistrationEntries } from "../../../../../../../registration-pdf-engine/property/object/right/__RegistrationEntries";

const BASE_COLUMN_COUNT = 25;

type RightRegistrationTableProps = {
  readonly rightSection: RightSection;
  readonly rightRegistration: RightRegistration | null;
  readonly selectedRow: SelectedRightRow | null;
  readonly setSelectedRow: (selectedRow: SelectedRightRow) => void;
};

/*------------------------------------------------------------------------------------
 * 権利部Table（甲区・乙区共通）
 *------------------------------------------------------------------------------------*/
export function RightRegistrationTable({
  rightSection,
  rightRegistration,
  selectedRow,
  setSelectedRow,
}: RightRegistrationTableProps) {
  const caption = createRightSectionCaption(rightSection.sectionType);

  /** 行の ID から解析済みオブジェクトを探し、選択状態を更新する。 */
  function handleRowClick(event: MouseEvent<HTMLTableRowElement>) {
    const id = event.currentTarget.dataset.registrationId;
    if (!id || !rightRegistration) return;

    const row = findRowById(rightRegistration, id);
    if (!row) return;

    const entries = createRegistrationEntries(rightRegistration)
      .filter((entry) => entry.row === row);
    const validHolders = entries.length > 0 &&
      entries.every((entry) => entry.holder !== null)
      ? entries.map((entry) => entry.holder!)
      : null;

    setSelectedRow({ sectionType: rightSection.sectionType, row, validHolders });
  }

  return (
    <div className="property-registration-table__wrap">
      <table className="property-registration-table" aria-label={caption}>
        <colgroup>
          {Array.from({ length: BASE_COLUMN_COUNT }, (_, columnIndex) => (
            <col key={columnIndex} />
          ))}
        </colgroup>

        <tbody>
          <tr>
            <td colSpan={25} className="property-registration-table__caption">
              {caption}
            </td>
          </tr>

          <tr>
            <td colSpan={3} className="property-registration-table__column">
              順位番号
            </td>
            <td colSpan={8} className="property-registration-table__column">
              登記の目的
            </td>
            <td colSpan={5} className="property-registration-table__column">
              受付年月日・受付番号
            </td>
            <td colSpan={9} className="property-registration-table__column">
              権利者その他の事項
            </td>
          </tr>

          {rightSection.tableFrame.rows.map((row, rowIndex) => {
            const objectRow = rightRegistration?.rows.find(
              (parsedRow) => parsedRow.row === row,
            );
            const objectId = objectRow
              ? rightRegistration?.getRowId(objectRow) ?? undefined
              : undefined;
            const isSelected =
              objectId !== undefined &&
              selectedRow?.sectionType === rightSection.sectionType &&
              selectedRow.row.row === row;
            const nextRow = rightSection.tableFrame.rows[rowIndex + 1];
            const continuesToSupplementaryRegistration =
              nextRow !== undefined && isSupplementaryRank(nextRow.rankNumber);
            const rankCellClassName = continuesToSupplementaryRegistration
              ? "property-registration-table__value " +
                "property-registration-table__value--no-border-bottom"
              : "property-registration-table__value";

            return (
              <tr
                key={`${row.rankNumber}-${rowIndex}`}
                data-registration-id={objectId}
                className={
                  isSelected
                    ? "property-registration-table__row--selected"
                    : undefined
                }
                onClick={handleRowClick}
              >
                <td colSpan={3} className={rankCellClassName}>
                  {renderRegistrationCellText(row.rankNumber)}
                </td>
                <td colSpan={8} className="property-registration-table__value">
                  {renderRegistrationCellText(row.registrationPurpose)}
                </td>
                <td colSpan={5} className="property-registration-table__value">
                  {renderRegistrationCellText(row.receipt.originalText)}
                </td>
                <td colSpan={9} className="property-registration-table__value">
                  {renderRegistrationCellText(row.matter.originalText)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** 順位番号が付記登記を示すか判定する。 */
function isSupplementaryRank(rankNumber: string): boolean {
  return rankNumber.replace(/[ \u3000_]/g, "").startsWith("付記");
}

/** 甲区・乙区に対応する表示見出しを返す。 */
function createRightSectionCaption(
  sectionType: typeof SectionType.KOU_RIGHT | typeof SectionType.OTSU_RIGHT
): string {
  if (sectionType === SectionType.KOU_RIGHT) {
    return "権　利　部（甲区）（所有権に関する事項）";
  }

  return "権　利　部（乙区）（所有権以外の権利に関する事項）";
}
