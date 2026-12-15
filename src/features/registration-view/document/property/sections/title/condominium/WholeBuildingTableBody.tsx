import type {
    WholeBuildingTitleSection,
} from '../../../../../../../../registration-pdf-engine/property/physical/section/title/wholeBuilding/WholeBuildingTitleSection'
import {renderArea} from '../../renderArea'
import {renderRegistrationCellText} from '../../renderRegistrationCellText'

type WholeBuildingTableBodyProps = {
    readonly titleSection: WholeBuildingTitleSection
}

/*------------------------------------------------------------------------------------
 * 一棟の建物の表示Table
 *
 * 区分建物の各表題部で25本の基準列を共有するため、tbodyだけを返す。
 *------------------------------------------------------------------------------------*/
export function WholeBuildingTableBody({
    titleSection,
}: WholeBuildingTableBodyProps) {
    return (
        <tbody>
            <tr>
                <td colSpan={5} className="property-registration-table__label">
                    専有部分の家屋番号
                </td>
                <td colSpan={20} className="property-registration-table__value">
                    {renderRegistrationCellText(
                        titleSection.exclusivePartHouseNumber.value,
                    )}
                </td>
            </tr>

            <tr>
                <td colSpan={11} className="property-registration-table__caption">
                    {'表　題　部　（一棟の建物の表示）'}
                </td>
                <td colSpan={2} className="property-registration-table__label">
                    調製
                </td>
                <td colSpan={5} className="property-registration-table__value">
                    {renderRegistrationCellText(titleSection.adjustment.value)}
                </td>
                <td colSpan={3} className="property-registration-table__label">
                    所在図番号
                </td>
                <td colSpan={4} className="property-registration-table__value">
                    {renderRegistrationCellText(titleSection.locationMapNumber.value)}
                </td>
            </tr>

            {renderRowFrame('所　　　在', titleSection.location.rows)}
            {titleSection.buildingName !== null &&
                renderRowFrame('建物の名称', titleSection.buildingName.rows)}

            <tr>
                <td colSpan={6} className="property-registration-table__column">
                    {'①　構　　　造'}
                </td>
                <td colSpan={8} className="property-registration-table__column">
                    {'②　床　面　積　㎡'}
                </td>
                <td colSpan={11} className="property-registration-table__column">
                    原因及びその日付〔登記の日付〕
                </td>
            </tr>

            {titleSection.tableFrame.rows.map((row, rowIndex) => (
                <tr key={`${row.structure}-${rowIndex}`}>
                    <td colSpan={6} className="property-registration-table__value">
                        {renderRegistrationCellText(row.structure)}
                    </td>
                    <td
                        colSpan={8}
                        className="property-registration-table__value property-registration-table__value--right property-registration-table__area-value"
                    >
                        {renderArea(row.floorArea)}
                    </td>
                    <td colSpan={11} className="property-registration-table__value">
                        {renderRegistrationCellText(row.causeAndDate)}
                    </td>
                </tr>
            ))}
        </tbody>
    )
}

type RowFrameItem = {
    readonly registrationMatter: string
    readonly causeAndDate: string
}

/** 所在・建物の名称に共通する変更履歴行を表示する。 */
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
                    className="property-registration-table__label"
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
