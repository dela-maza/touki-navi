import {formatArea} from '../../area/formatArea'
import {normalizeArea} from '../../area/normalizeArea'
import {removeSpaces} from '../../../../shared/text/removeSpaces'
import type {
    ExclusivePartTitleSection,
} from '../../physical/section/title/exclusivePart/ExclusivePartTitleSection'
import type {
    SiteRightTitleSection,
} from '../../physical/section/title/siteRight/SiteRightTitleSection'
import type {
    SiteRightLandTitleSection,
} from '../../physical/section/title/siteRightLand/SiteRightLandTitleSection'
import type {
    WholeBuildingTitleSection,
} from '../../physical/section/title/wholeBuilding/WholeBuildingTitleSection'

// 見出し下の各項目を揃える全角8文字幅のラベル欄
const LABEL_COLUMN_WIDTH = 8
const DESCRIPTION_INDENT = '\u3000'

/*------------------------------------------------------------------------------------
 * 区分建物の各表題部Sectionから表示用文字列を生成する。
 *------------------------------------------------------------------------------------*/
export function descriptionCondominiumTitleSections(
    wholeBuilding: WholeBuildingTitleSection,
    exclusivePart: ExclusivePartTitleSection,
    siteRight: SiteRightTitleSection | null,
    siteRightLand: SiteRightLandTitleSection | null,
): string {
    const exclusivePartCurrent = exclusivePart.current
    const descriptionBlocks = [
        [
            '一棟の建物の表示',
            descriptionLine('所　　　在', wholeBuilding.location.current),
            ...descriptionWholeBuildingDetails(wholeBuilding),
        ].join('\n'),
        [
            '専有部分の建物の表示',
            descriptionLine('家屋番号', exclusivePart.houseNumber.current),
            ...(exclusivePart.buildingName === null ? [] : [
                descriptionLine('建物の名称', exclusivePart.buildingName.current),
            ]),
            descriptionLine('種　　　類', exclusivePartCurrent.buildingType),
            descriptionLine('構　　　造', exclusivePartCurrent.structure),
            ...descriptionBuildingFloorArea(
                exclusivePartCurrent.floorArea,
            ).map((floorArea, index) =>
                descriptionLine(index === 0 ? '床　面　積' : '', floorArea),
            ),
        ].join('\n'),
    ]

    if (siteRight !== null) {
        descriptionBlocks.push([
            '敷地権の表示',
            ...siteRight.current.flatMap(row => [
                descriptionLine('土地の符号', row.landSymbol),
                descriptionLine('敷地権の種類', row.siteRightType),
                descriptionLine('敷地権の割合', row.siteRightRatio),
            ]),
        ].join('\n'))
    }

    if (siteRightLand !== null) {
        descriptionBlocks.push([
            '敷地権の目的である土地の表示',
            ...siteRightLand.current.flatMap(row => [
                descriptionLine('土地の符号', row.landSymbol),
                descriptionLine(
                    '所在及び地番',
                    row.locationAndParcelNumber,
                ),
                descriptionLine('地　　　目', row.landCategory),
                descriptionLine(
                    '地　　　積',
                    formatArea(row.area, {includeUnit: true}),
                ),
            ]),
        ].join('\n'))
    }

    return descriptionBlocks.join('\n')
}

/** 一棟の建物に名称がなければ、代わりに構造と各階の床面積を記載する。 */
function descriptionWholeBuildingDetails(
    wholeBuilding: WholeBuildingTitleSection,
): readonly string[] {
    if (wholeBuilding.buildingName !== null) {
        return [descriptionLine('建物の名称', wholeBuilding.buildingName.current)]
    }

    const {structure, floorArea} = wholeBuilding.current
    return [
        descriptionLine('構　　　造', structure),
        ...descriptionBuildingFloorArea(floorArea).map((area, index) =>
            descriptionLine(index === 0 ? '床　面　積' : '', area),
        ),
    ]
}

/** 階ごとの床面積を、階数を含む一続きの表示値へ変換する。 */
function descriptionBuildingFloorArea(
    floorArea: string,
): readonly string[] {
    return floorArea
        .split('\n')
        .map(removeSpaces)
        .map(areaByFloor => `${normalizeArea(areaByFloor)}㎡`)
}

/** 全角8文字幅のラベル欄と値から、字下げした1行を生成する。 */
function descriptionLine(label: string, value: string): string {
    return `${DESCRIPTION_INDENT}` +
        `${label.padEnd(LABEL_COLUMN_WIDTH, DESCRIPTION_INDENT)}` +
        value
}
