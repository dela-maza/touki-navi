import type {
    ExclusivePartTitleSection,
} from '../../../../../../../../registration-pdf-engine/property/physical/section/title/exclusivePart/ExclusivePartTitleSection'
import {renderArea} from '../../renderArea'
import {renderRegistrationCellText} from '../../renderRegistrationCellText'

type ExclusivePartTableBodyProps = {
    readonly propertyNumber: string
    readonly titleSection: ExclusivePartTitleSection
}

/*------------------------------------------------------------------------------------
 * 専有部分の建物の表示Table
 *
 * 区分建物の各表題部で25本の基準列を共有するため、tbodyだけを返す。
 *------------------------------------------------------------------------------------*/
export function ExclusivePartTableBody({
    propertyNumber,
    titleSection,
}: ExclusivePartTableBodyProps) {
    return (
        <tbody>
            <tr>
                <td colSpan={15} className="property-registration-table__caption">
                    {'表　題　部　（専有部分の建物の表示）'}
                </td>
                <td colSpan={3} className="property-registration-table__label">
                    不動産番号
                </td>
                <td colSpan={7} className="property-registration-table__value">
                    {renderRegistrationCellText(propertyNumber)}
                </td>
            </tr>

            {renderRowFrame('家屋番号', titleSection.houseNumber.rows)}
            {titleSection.buildingName !== null &&
                renderRowFrame('建物の名称', titleSection.buildingName.rows)}

            <tr>
                <td colSpan={3} className="property-registration-table__column">
                    {'①　種　類'}
                </td>
                <td colSpan={7} className="property-registration-table__column">
                    {'②　構　　　造'}
                </td>
                <td colSpan={7} className="property-registration-table__column">
                    {'③　床　面　積　㎡'}
                </td>
                <td colSpan={8} className="property-registration-table__column">
                    原因及びその日付〔登記の日付〕
                </td>
            </tr>

            {titleSection.tableFrame.rows.map((row, rowIndex) => (
                <tr key={`${row.buildingType}-${rowIndex}`}>
                    <td colSpan={3} className="property-registration-table__value">
                        {renderRegistrationCellText(row.buildingType)}
                    </td>
                    <td colSpan={7} className="property-registration-table__value">
                        {renderRegistrationCellText(row.structure)}
                    </td>
                    <td
                        colSpan={7}
                        className="property-registration-table__value property-registration-table__value--right property-registration-table__area-value"
                    >
                        {renderArea(row.floorArea)}
                    </td>
                    <td colSpan={8} className="property-registration-table__value">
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

/** 家屋番号・建物の名称に共通する変更履歴行を表示する。 */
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
