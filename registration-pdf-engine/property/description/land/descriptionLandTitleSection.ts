import {formatArea} from '../../area/formatArea'
import type {
    LandTableRow,
} from '../../physical/section/title/land/LandTableRow'

// 登記申請書の不動産の表示に使用する全角空白
const LABEL_SEPARATOR = '　　　'

/*------------------------------------------------------------------------------------
 * 土地表題部の現在値から表示用文字列を生成する。
 *------------------------------------------------------------------------------------*/
export function descriptionLandTitleSection(
    location: string,
    current: LandTableRow,
): string {
    return [
        `所在${LABEL_SEPARATOR}${location}`,
        `地番${LABEL_SEPARATOR}${current.parcelNumber}`,
        `地目${LABEL_SEPARATOR}${current.landCategory}`,
        `地積${LABEL_SEPARATOR}${formatArea(current.area, {includeUnit: true})}`,
    ].join('\n')
}
