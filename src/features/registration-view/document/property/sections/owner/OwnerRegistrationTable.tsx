import type {OwnerSection} from '../../../../../../../registration-pdf-engine/property/physical/section/owner/OwnerSection'
import {renderRegistrationCellText} from '../renderRegistrationCellText'

const BASE_COLUMN_COUNT = 25

type OwnerRegistrationTableProps = {
    readonly ownerSection: OwnerSection
}

/*------------------------------------------------------------------------------------
 * 表題部に付随する所有者Sectionを一行のTableへ表示する。
 *------------------------------------------------------------------------------------*/
export function OwnerRegistrationTable({
    ownerSection,
}: OwnerRegistrationTableProps) {
    return (
        <div className="property-registration-table__wrap">
            <table
                className="property-registration-table"
                aria-label="所有者"
            >
                <colgroup>
                    {Array.from(
                        {length: BASE_COLUMN_COUNT},
                        (_, columnIndex) => (
                            <col key={columnIndex}/>
                        ),
                    )}
                </colgroup>

                <tbody>
                    <tr>
                        <td colSpan={3} className="property-registration-table__label">
                            {'所　有　者'}
                        </td>
                        <td colSpan={22} className="property-registration-table__value">
                            {renderRegistrationCellText(ownerSection.owner.value)}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    )
}
