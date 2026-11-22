import {normalizeArea} from '../../area/normalizeArea'

// 階数と面積の間に表示する全角空白
const FLOOR_AREA_SEPARATOR = '\u3000'.repeat(1)

/*-----------------------------------------------------------------------------------
 *  床面積の各行に単位を付け、表示用文字列を生成する。
 *----------------------------------------------------------------------------------*/
export function descriptionFloorArea(floorArea: string,): string {

    return floorArea
        .split('\n')
        .map(descriptionFloorAreaLine)
        .join('\n')
}

/*-----------------------------------------------------------------------------------
 *  階数と床面積を全角空白で揃え、単位を付ける。
 *----------------------------------------------------------------------------------*/
function descriptionFloorAreaLine(areaByFloor: string): string {

    const match = areaByFloor.match(/^(.+?階)[ \u3000]*(.+)$/)

    if (match === null) {
        return `${normalizeArea(areaByFloor)}㎡`
    }

    const [, floor, area] = match
    return `${floor}${FLOOR_AREA_SEPARATOR}${normalizeArea(area)}㎡`
}
