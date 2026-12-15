import type {
    SiteRightTitleSection,
} from '../../../../../../../../registration-pdf-engine/property/physical/section/title/siteRight/SiteRightTitleSection'
import {renderRegistrationCellText} from '../../renderRegistrationCellText'

type SiteRightTableBodyProps = {
    readonly titleSection: SiteRightTitleSection
}

/*------------------------------------------------------------------------------------
 * 敷地権の表示Table
 *
 * 区分建物の各表題部で25本の基準列を共有するため、tbodyだけを返す。
 *------------------------------------------------------------------------------------*/
export function SiteRightTableBody({
    titleSection,
}: SiteRightTableBodyProps) {
    return (
        <tbody>
            <tr>
                <td colSpan={25} className="property-registration-table__caption">
                    {'表　題　部　（敷地権の表示）'}
                </td>
            </tr>

            <tr>
                <td colSpan={3} className="property-registration-table__column">
                    ①土地の符号
                </td>
                <td colSpan={6} className="property-registration-table__column">
                    ② 敷地権の種類
                </td>
                <td colSpan={8} className="property-registration-table__column">
                    ③ 敷地権の割合
                </td>
                <td colSpan={8} className="property-registration-table__column">
                    原因及びその日付〔登記の日付〕
                </td>
            </tr>

            {titleSection.tableFrame.rows.map((row, rowIndex) => (
                <tr key={`${row.landSymbol}-${rowIndex}`}>
                    <td colSpan={3} className="property-registration-table__value">
                        {renderRegistrationCellText(row.landSymbol)}
                    </td>
                    <td colSpan={6} className="property-registration-table__value">
                        {renderRegistrationCellText(row.siteRightType)}
                    </td>
                    <td colSpan={8} className="property-registration-table__value">
                        {renderRegistrationCellText(row.siteRightRatio)}
                    </td>
                    <td colSpan={8} className="property-registration-table__value">
                        {renderRegistrationCellText(row.causeAndDate)}
                    </td>
                </tr>
            ))}
        </tbody>
    )
}
