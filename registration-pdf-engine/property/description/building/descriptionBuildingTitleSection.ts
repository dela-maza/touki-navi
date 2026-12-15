import {descriptionFloorArea} from '../area/descriptionFloorArea'
import type {
    BuildingTableRow,
} from '../../physical/section/title/building/BuildingTableRow'

// 登記申請書の不動産の表示に使用するラベル欄の全角文字数
const LABEL_COLUMN_WIDTH = 6

/*------------------------------------------------------------------------------------
 * 建物表題部の現在値から表示用文字列を生成する。
 *------------------------------------------------------------------------------------*/
export function descriptionBuildingTitleSection(
    location: string,
    houseNumber: string,
    current: BuildingTableRow,
): string {

    const floorAreaLines = descriptionFloorArea(current.floorArea)
        .split('\n')

    return [
        descriptionLine('所　　在', location),
        descriptionLine('家屋番号', houseNumber),
        descriptionLine('種　　類', current.buildingType),
        descriptionLine('構　　造', current.structure),
        ...floorAreaLines.map((floorArea, index) =>
            descriptionLine(index === 0 ? '床面積' : '', floorArea),
        ),
    ].join('\n')
}

/*------------------------------------------------------------------------------------
 *  ラベル欄を全角6文字幅に揃えた1行を生成する。
 *------------------------------------------------------------------------------------*/
function descriptionLine(label: string, value: string): string {
    return `${label.padEnd(LABEL_COLUMN_WIDTH, '　')}${value}`
}
