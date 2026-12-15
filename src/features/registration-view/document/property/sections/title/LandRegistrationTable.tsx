import type {
    LandTitleSection,
} from '../../../../../../../registration-pdf-engine/property/physical/section/title/land/LandTitleSection'
import {renderRegistrationCellText} from '../renderRegistrationCellText'
import {renderArea} from '../renderArea'

const BASE_COLUMN_COUNT = 25

type LandRegistrationTableProps = {
    // 不動産番号はPropertyRegistrationが保持する。
    readonly propertyNumber: string

    // 土地の表題部
    readonly titleSection: LandTitleSection
}

/*------------------------------------------------------------------------------------
 * 土地表題部Table
 *
 * 登記簿の不規則な列幅を表現するため、25本の等幅基準列をcolSpanで結合する。
 *------------------------------------------------------------------------------------*/
export function LandRegistrationTable({
    propertyNumber,
    titleSection,
}: LandRegistrationTableProps) {

    // 所在RowFrame
    const locationRows = titleSection.location.rows
    // 土地TableFrame
    const landRows = titleSection.tableFrame.rows

    return (
        <div className="property-registration-table__wrap">
            <table
                className="property-registration-table"
                aria-label="土地の表題部"
            >
                {/* col offset */}
                <colgroup>
                    {Array.from(
                        {length: BASE_COLUMN_COUNT},
                        (_, columnIndex) => (
                            <col key={columnIndex}/>
                        ),
                    )}
                </colgroup>

                <tbody>
                    {/* 表題部（土地の表示） */}
                    <tr>
                        <td colSpan={8} className="property-registration-table__caption">
                            表　題　部　（土地の表示）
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

                    {/* 固定値（地図番号・筆界特定） */}
                    <tr>
                        <td colSpan={3} className="property-registration-table__column">
                            地図番号
                        </td>
                        <td colSpan={7} className="property-registration-table__value">
                            {renderRegistrationCellText(titleSection.mapNumber.value)}
                        </td>
                        <td colSpan={3} className="property-registration-table__column">
                            筆界特定
                        </td>
                        <td colSpan={12} className="property-registration-table__value">
                            {renderRegistrationCellText(
                                titleSection.boundaryIdentification.value,
                            )}
                        </td>
                    </tr>

                    {/* 所在（変更履歴） */}
                    {locationRows.map((locationRow, rowIndex) => (

                        <tr key={`${locationRow.registrationMatter}-${rowIndex}`}>

                            {/* 登記事項名 */}
                            {rowIndex === 0 && (
                                <td
                                    colSpan={3}
                                    rowSpan={locationRows.length}
                                    className="property-registration-table__column"
                                >
                                    所　　在
                                </td>
                            )}

                            {/* 登記事項内容 */}
                            <td colSpan={15} className="property-registration-table__value">
                                {renderRegistrationCellText(locationRow.registrationMatter)}
                            </td>

                            {/* 登記原因 */}
                            <td colSpan={7} className="property-registration-table__value">
                                {renderRegistrationCellText(locationRow.causeAndDate)}
                            </td>
                        </tr>
                    ))}

                    {/* 土地履歴の見出し */}
                    <tr>
                        <td colSpan={5} className="property-registration-table__column">
                            ①　地　番
                        </td>
                        <td colSpan={4} className="property-registration-table__column">
                            ②　地　目
                        </td>
                        <td colSpan={7} className="property-registration-table__column">
                            ③　地　積　㎡
                        </td>
                        <td colSpan={9} className="property-registration-table__column">
                            原因及びその日付〔登記の日付〕
                        </td>
                    </tr>

                    {/* 地番・地目・地積・原因及びその日付（変更履歴） */}
                    {landRows.map((landRow, rowIndex) => (

                        <tr key={`${landRow.parcelNumber}-${rowIndex}`}>

                            {/* 地番*/}
                            <td colSpan={5} className="property-registration-table__value">
                                {renderRegistrationCellText(landRow.parcelNumber)}
                            </td>

                            {/* 地目 */}
                            <td colSpan={4} className="property-registration-table__value">
                                {renderRegistrationCellText(landRow.landCategory)}
                            </td>

                            {/* 地積 */}
                            <td
                                colSpan={7}
                                className="property-registration-table__value property-registration-table__value--right property-registration-table__area-value"
                            >
                                {renderArea(landRow.area)}
                            </td>

                            {/* 登記原因 */}
                            <td colSpan={9} className="property-registration-table__value">
                                {renderRegistrationCellText(landRow.causeAndDate)}
                            </td>

                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
