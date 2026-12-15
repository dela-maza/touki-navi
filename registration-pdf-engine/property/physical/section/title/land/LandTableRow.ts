import {normalizeArea} from '../../../../area/normalizeArea'
import {
    removePhysicalLineBreaks,
} from '../../../../../pdf/removePhysicalLineBreaks'

/*------------------------------------------------------------------------------------
 * 土地表題部Tableの1行
 *------------------------------------------------------------------------------------*/
export type LandTableRow = {

    // 地番
    readonly parcelNumber: string

    // 地目
    readonly landCategory: string

    // 地積
    readonly area: string

    // 原因及びその日付〔登記の日付〕
    readonly causeAndDate: string
}

/** 4つのセルから土地表題部Tableの1行を生成する。 */
export function createLandTableRow(cells: readonly string[]): LandTableRow {

    if (cells.length !== 4) {
        throw new Error(
            `土地表題部Tableの列数が一致しません。` +
            `期待値: 4, 実際値: ${cells.length}`,
        )
    }

    return {
        parcelNumber: removePhysicalLineBreaks(cells[0]),
        landCategory: removePhysicalLineBreaks(cells[1]),
        area: normalizeArea(removePhysicalLineBreaks(cells[2])),
        causeAndDate: cells[3],
    }
}
