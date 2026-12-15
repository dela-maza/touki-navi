import {Fragment, type ReactNode} from 'react'
import type {TitleSection} from '../../../../../../../registration-pdf-engine/property/physical/section/title/TitleSection'
import {
    ExclusivePartTitleSection,
} from '../../../../../../../registration-pdf-engine/property/physical/section/title/exclusivePart/ExclusivePartTitleSection'
import {
    SiteRightLandTitleSection,
} from '../../../../../../../registration-pdf-engine/property/physical/section/title/siteRightLand/SiteRightLandTitleSection'
import {
    SiteRightTitleSection,
} from '../../../../../../../registration-pdf-engine/property/physical/section/title/siteRight/SiteRightTitleSection'
import {
    WholeBuildingTitleSection,
} from '../../../../../../../registration-pdf-engine/property/physical/section/title/wholeBuilding/WholeBuildingTitleSection'
import {ExclusivePartTableBody} from './condominium/ExclusivePartTableBody'
import {SiteRightLandTableBody} from './condominium/SiteRightLandTableBody'
import {SiteRightTableBody} from './condominium/SiteRightTableBody'
import {WholeBuildingTableBody} from './condominium/WholeBuildingTableBody'

const BASE_COLUMN_COUNT = 25

type CondominiumTitleRegistrationTableProps = {
    readonly propertyNumber: string
    readonly titleSections: readonly TitleSection[]
}

/*------------------------------------------------------------------------------------
 * 区分建物表題部Table
 *
 * 複数の表題部tbodyで、25本の等幅基準列を共有する。
 *------------------------------------------------------------------------------------*/
export function CondominiumTitleRegistrationTable({
    propertyNumber,
    titleSections,
}: CondominiumTitleRegistrationTableProps) {
    const wholeBuildingSections = titleSections.filter(
        titleSection => titleSection instanceof WholeBuildingTitleSection,
    )

    if (wholeBuildingSections.length === 0) {
        throw new Error('区分建物Tableに必要な一棟の建物の表示を取得できません。')
    }

    return (
        <div className="property-registration-table__wrap">
            <table
                className="property-registration-table"
                aria-label="区分建物の表題部"
            >
                <colgroup>
                    {Array.from(
                        {length: BASE_COLUMN_COUNT},
                        (_, columnIndex) => <col key={columnIndex}/>,
                    )}
                </colgroup>

                {titleSections.map((titleSection, sectionIndex) => {
                    const key =
                        `${titleSection.titleSectionType}-${sectionIndex}`

                    if (titleSection instanceof WholeBuildingTitleSection) {
                        return withSectionMargin(key, sectionIndex, (
                            <WholeBuildingTableBody
                                titleSection={titleSection}
                            />
                        ))
                    }

                    if (titleSection instanceof ExclusivePartTitleSection) {
                        return withSectionMargin(key, sectionIndex, (
                            <ExclusivePartTableBody
                                propertyNumber={propertyNumber}
                                titleSection={titleSection}
                            />
                        ))
                    }

                    if (titleSection instanceof SiteRightLandTitleSection) {
                        return withSectionMargin(key, sectionIndex, (
                            <SiteRightLandTableBody
                                titleSection={titleSection}
                            />
                        ))
                    }

                    if (titleSection instanceof SiteRightTitleSection) {
                        return withSectionMargin(key, sectionIndex, (
                            <SiteRightTableBody
                                titleSection={titleSection}
                            />
                        ))
                    }

                    return null
                })}
            </table>
        </div>
    )
}

/** tbody間ではmarginが効かないため、2つ目以降の表題部前に余白行を置く。 */
function withSectionMargin(
    key: string,
    sectionIndex: number,
    sectionBody: ReactNode,
): ReactNode {
    return (
        <Fragment key={key}>
            {sectionIndex > 0 && (
                <tbody aria-hidden="true">
                    <tr>
                        <td
                            colSpan={BASE_COLUMN_COUNT}
                            className="property-registration-table__section-gap"
                        />
                    </tr>
                </tbody>
            )}
            {sectionBody}
        </Fragment>
    )
}
