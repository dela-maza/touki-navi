import type {
    SiteRightLandTitleSection,
} from '../../../../../../../../registration-pdf-engine/property/physical/section/title/siteRightLand/SiteRightLandTitleSection'
import {renderArea} from '../../renderArea'
import {renderRegistrationCellText} from '../../renderRegistrationCellText'

type SiteRightLandTableBodyProps = {
    readonly titleSection: SiteRightLandTitleSection
}

/*------------------------------------------------------------------------------------
 * 敷地権の目的である土地の表示Table
 *
 * 区分建物の各表題部で25本の基準列を共有するため、tbodyだけを返す。
 *------------------------------------------------------------------------------------*/
export function SiteRightLandTableBody({
    titleSection,
}: SiteRightLandTableBodyProps) {
    return (
        <tbody>
            <tr>
                <td colSpan={25} className="property-registration-table__caption">
                    {'表　題　部　（ 敷地権の目的である土地の表示 ）'}
                </td>
            </tr>

            <tr>
                <td colSpan={4} className="property-registration-table__column">
                    ①　土地の符号
                </td>
                <td colSpan={6} className="property-registration-table__column">
                    {'②　所在及び地番'}
                </td>
                <td colSpan={3} className="property-registration-table__column">
                    {'③　地目'}
                </td>
                <td colSpan={5} className="property-registration-table__column">
                    {'④　地積　㎡'}
                </td>
                <td colSpan={7} className="property-registration-table__column">
                    登記の日付
                </td>
            </tr>

            {titleSection.tableFrame.rows.map((row, rowIndex) => (
                <tr key={`${row.landSymbol}-${rowIndex}`}>
                    <td colSpan={4} className="property-registration-table__value">
                        {renderRegistrationCellText(row.landSymbol)}
                    </td>
                    <td colSpan={6} className="property-registration-table__value">
                        {renderRegistrationCellText(row.locationAndParcelNumber)}
                    </td>
                    <td colSpan={3} className="property-registration-table__value">
                        {renderRegistrationCellText(row.landCategory)}
                    </td>
                    <td
                        colSpan={5}
                        className="property-registration-table__value property-registration-table__value--right property-registration-table__area-value"
                    >
                        {renderArea(row.area)}
                    </td>
                    <td colSpan={7} className="property-registration-table__value">
                        {renderRegistrationCellText(row.registrationDate)}
                    </td>
                </tr>
            ))}
        </tbody>
    )
}
