import type { JointCollateralSection } from "../../../../../../../registration-pdf-engine/property/physical/section/jointCollateral/JointCollateralSection";
import { renderRegistrationCellText } from "../renderRegistrationCellText";
import styles from "./JointCollateralRegistrationTable.module.css";

/** 登記簿に含まれる共同担保目録を、記載順に表示する。 */
export function JointCollateralRegistrationTable({
  sections,
}: {
  readonly sections: readonly JointCollateralSection[];
}) {
  return (
    <div className="property-registration-table__wrap">
      {sections.map((section, sectionIndex) => (
        <table
          key={sectionIndex}
          className={`property-registration-table ${styles.table}`}
          aria-label={`共同担保目録 ${section.symbolAndNumber.value}`}
        >
          <colgroup>
            {Array.from({ length: 25 }, (_, columnIndex) => (
              <col key={columnIndex} />
            ))}
          </colgroup>
          <tbody>
            <tr>
              <td colSpan={25} className="property-registration-table__caption">
                共同担保目録
              </td>
            </tr>
            <tr>
              <td colSpan={5} className="property-registration-table__label">記号及び番号</td>
              <td colSpan={10} className="property-registration-table__value">
                {renderRegistrationCellText(section.symbolAndNumber.value)}
              </td>
              <td colSpan={3} className="property-registration-table__label">調製</td>
              <td colSpan={7} className="property-registration-table__value">
                {renderRegistrationCellText(section.adjustment.value)}
              </td>
            </tr>
            <tr>
              <td colSpan={2} className="property-registration-table__column">番号</td>
              <td colSpan={15} className="property-registration-table__column">担保の目的である権利の表示</td>
              <td colSpan={3} className="property-registration-table__column">順位番号</td>
              <td colSpan={5} className="property-registration-table__column">予備</td>
            </tr>
            {section.tableFrame.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <td colSpan={2} className="property-registration-table__value">
                  {renderRegistrationCellText(row.number)}
                </td>
                <td colSpan={15} className="property-registration-table__value">
                  {renderRegistrationCellText(row.securedRightDescription)}
                </td>
                <td colSpan={3} className="property-registration-table__value">
                  {renderRegistrationCellText(row.rankNumber)}
                </td>
                <td colSpan={5} className="property-registration-table__value">
                  {renderRegistrationCellText(row.remarks)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
}
