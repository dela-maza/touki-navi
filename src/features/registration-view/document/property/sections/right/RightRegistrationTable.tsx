import type { RightSection } from "../../../../../../../registration-pdf-engine/property/section/right/RightSection";
import { SectionType } from "../../../../../../../registration-pdf-engine/property/section/SectionType";
import type { SelectedRightRow } from "../../../../SelectedRightRow";
import { renderRegistrationCellText } from "../renderRegistrationCellText";

const BASE_COLUMN_COUNT = 25;

type RightRegistrationTableProps = {
  readonly rightSection: RightSection;
  readonly selectedRow: SelectedRightRow | null;
  readonly setSelectedRow: (selectedRow: SelectedRightRow) => void;
};

/*------------------------------------------------------------------------------------
 * 権利部Table（甲区・乙区共通）
 *------------------------------------------------------------------------------------*/
export function RightRegistrationTable({
  rightSection,
  selectedRow,
  setSelectedRow,
}: RightRegistrationTableProps) {
  const caption = createRightSectionCaption(rightSection.sectionType);

  // 行がクリックされたときに選択状態を更新する
  function handleRowClick(row: SelectedRightRow["row"], rowIndex: number) {
    const selection: SelectedRightRow = {
      sectionType: rightSection.sectionType,
      rowIndex,
      row,
    };
    console.log("選択した登記行", selection);
    setSelectedRow(selection);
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
            const isSelected =
              selectedRow?.sectionType === rightSection.sectionType &&
              selectedRow.rowIndex === rowIndex;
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
                className={
                  isSelected
                    ? "property-registration-table__row--selected"
                    : undefined
                }
                onClick={() => handleRowClick(row, rowIndex)}
              >
                <td colSpan={3} className={rankCellClassName}>
                  {renderRegistrationCellText(row.rankNumber)}
                </td>
                <td colSpan={8} className="property-registration-table__value">
                  {renderRegistrationCellText(row.registrationPurpose)}
                </td>
                <td colSpan={5} className="property-registration-table__value">
                  {renderRegistrationCellText(row.receipt)}
                </td>
                <td colSpan={9} className="property-registration-table__value">
                  {renderRegistrationCellText(row.rightHolderAndOtherMatters)}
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
