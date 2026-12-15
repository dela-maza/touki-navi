import type {
    BuildingTitleSection,
} from '../../../../../../../registration-pdf-engine/property/physical/section/title/building/BuildingTitleSection'
import {renderArea} from '../renderArea'
import {renderRegistrationCellText} from '../renderRegistrationCellText'

const BASE_COLUMN_COUNT = 25

type BuildingRegistrationTableProps = {
    // 不動産番号はPropertyRegistrationが保持する。
    readonly propertyNumber: string

    // 建物の表題部
    readonly titleSection: BuildingTitleSection
}

/*------------------------------------------------------------------------------------
 * 建物表題部Table
 *
 * 登記簿の不規則な列幅を表現するため、25本の等幅基準列をcolSpanで結合する。
 *------------------------------------------------------------------------------------*/
export function BuildingRegistrationTable({
    propertyNumber,
    titleSection,
}: BuildingRegistrationTableProps) {
    const locationRows = titleSection.location.rows
    const houseNumberRows = titleSection.houseNumber.rows
    const buildingRows = titleSection.tableFrame.rows

    return (
        <div className="property-registration-table__wrap">
            <table
                className="property-registration-table"
                aria-label="建物の表題部"
            >
                <colgroup>
                    {Array.from(
                        {length: BASE_COLUMN_COUNT},
                        (_, columnIndex) => <col key={columnIndex}/>,
                    )}
                </colgroup>

                <tbody>
                    <tr>
                        <td colSpan={8} className="property-registration-table__caption">
                            {'表　題　部　（建物の表示）'}
                        </td>
                        <td colSpan={2} className="property-registration-table__label">
                            調製
                        </td>
                        <td colSpan={6} className="property-registration-table__value">
                            {renderRegistrationCellText(titleSection.adjustment.value)}
                        </td>
                        <td colSpan={3} className="property-registration-table__label">
                            不動産番号
                        </td>
                        <td colSpan={6} className="property-registration-table__value">
                            {renderRegistrationCellText(propertyNumber)}
                        </td>
                    </tr>

                    <tr>
                        <td colSpan={3} className="property-registration-table__column">
                            所在図番号
                        </td>
                        <td colSpan={22} className="property-registration-table__value">
                            {renderRegistrationCellText(titleSection.locationMapNumber.value)}
                        </td>
                    </tr>

                    {renderRowFrame('所　　在', locationRows)}
                    {renderRowFrame('家屋番号', houseNumberRows)}

                    <tr>
                        <td colSpan={3} className="property-registration-table__column">
                            {'①　種　類'}
                        </td>
                        <td colSpan={7} className="property-registration-table__column">
                            {'②　構　造'}
                        </td>
                        <td colSpan={6} className="property-registration-table__column">
                            {'③　床面積　㎡'}
                        </td>
                        <td colSpan={9} className="property-registration-table__column">
                            原因及びその日付〔登記の日付〕
                        </td>
                    </tr>

                    {buildingRows.map((buildingRow, rowIndex) => (
                        <tr key={`${buildingRow.buildingType}-${rowIndex}`}>
                            <td colSpan={3} className="property-registration-table__value">
                                {renderRegistrationCellText(buildingRow.buildingType)}
                            </td>
                            <td colSpan={7} className="property-registration-table__value">
                                {renderRegistrationCellText(buildingRow.structure)}
                            </td>
                            <td
                                colSpan={6}
                                className="property-registration-table__value property-registration-table__value--right property-registration-table__area-value"
                            >
                                {renderArea(buildingRow.floorArea)}
                            </td>
                            <td colSpan={9} className="property-registration-table__value">
                                {renderRegistrationCellText(buildingRow.causeAndDate)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

type RowFrameItem = {
    readonly registrationMatter: string
    readonly causeAndDate: string
}

/** 所在・家屋番号に共通する変更履歴行を表示する。 */
function renderRowFrame(
    label: string,
    rows: readonly RowFrameItem[],
) {
    return rows.map((row, rowIndex) => (
        <tr key={`${label}-${row.registrationMatter}-${rowIndex}`}>
            {rowIndex === 0 && (
                <td
                    colSpan={3}
                    rowSpan={rows.length}
                    className="property-registration-table__column"
                >
                    {label}
                </td>
            )}
            <td colSpan={15} className="property-registration-table__value">
                {renderRegistrationCellText(row.registrationMatter)}
            </td>
            <td colSpan={7} className="property-registration-table__value">
                {renderRegistrationCellText(row.causeAndDate)}
            </td>
        </tr>
    ))
}
