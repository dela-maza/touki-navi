import type {TitleSection} from './TitleSection'
import {TitleSectionType} from './TitleSectionType'
import {BuildingTitleSection} from './building/BuildingTitleSection'
import {detectTitleSectionType} from './detectTitleSectionType'
import {
    ExclusivePartTitleSection,
} from './exclusivePart/ExclusivePartTitleSection'
import {LandTitleSection} from './land/LandTitleSection'
import {
    SiteRightLandTitleSection,
} from './siteRightLand/SiteRightLandTitleSection'
import {SiteRightTitleSection} from './siteRight/SiteRightTitleSection'
import {
    WholeBuildingTitleSection,
} from './wholeBuilding/WholeBuildingTitleSection'

/*------------------------------------------------------------------------------------
 * 表題部の種別を判定し、対応する表題部インスタンスを生成する。
 *------------------------------------------------------------------------------------*/
export function createTitleSection(rawSectionText: string,): TitleSection {

    // 表題部の文字列から表題部種別（'土地の表示'、'建物の表示'、)を判定する。
    const titleSectionType = detectTitleSectionType(rawSectionText)

    switch (titleSectionType) {
        // 土地の表示
        case TitleSectionType.LAND:
            return LandTitleSection.fromRawSectionText(rawSectionText)

        // 主である建物の表示
        case TitleSectionType.BUILDING:
            return BuildingTitleSection.fromRawSectionText(rawSectionText)

        // 一棟の建物の表示
        case TitleSectionType.WHOLE_BUILDING:
            return WholeBuildingTitleSection.fromRawSectionText(rawSectionText)

        // 敷地権の目的である土地の表示
        case TitleSectionType.SITE_RIGHT_LAND:
            return SiteRightLandTitleSection.fromRawSectionText(rawSectionText)

        // 専有部分の建物の表示
        case TitleSectionType.EXCLUSIVE_PART:
            return ExclusivePartTitleSection.fromRawSectionText(rawSectionText)

        // 敷地権の表示
        case TitleSectionType.SITE_RIGHT:
            return SiteRightTitleSection.fromRawSectionText(rawSectionText)

        default:
            throw new Error(
                `表題部種別「${titleSectionType}」は未実装です。`,
            )
    }
}
