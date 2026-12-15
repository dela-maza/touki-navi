import {normalizeArea} from '../../../../area/normalizeArea'
import {
    removePhysicalLineBreaks,
} from '../../../../../pdf/removePhysicalLineBreaks'

/*------------------------------------------------------------------------------------
 * 敷地権の目的である土地の表示Tableの1行
 *------------------------------------------------------------------------------------*/
export type SiteRightLandTableRow = {
    // 土地の符号
    readonly landSymbol: string

    // 所在及び地番
    readonly locationAndParcelNumber: string

    // 地目
    readonly landCategory: string

    // 地積
    readonly area: string

    // 登記の日付
    readonly registrationDate: string
}

/** 5つのセルから敷地権目的土地の表示Tableの1行を生成する。 */
export function createSiteRightLandTableRow(
    cells: readonly string[],
): SiteRightLandTableRow {
    if (cells.length !== 5) {
        throw new Error(
            `敷地権目的土地の表示Tableの列数が一致しません。` +
            `期待値: 5, 実際値: ${cells.length}`,
        )
    }

    return {
        landSymbol: removePhysicalLineBreaks(cells[0]),
        locationAndParcelNumber: removePhysicalLineBreaks(cells[1]),
        landCategory: removePhysicalLineBreaks(cells[2]),
        area: normalizeArea(removePhysicalLineBreaks(cells[3])),
        registrationDate: removePhysicalLineBreaks(cells[4]),
    }
}
