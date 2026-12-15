import {formatFloorArea} from '../../../../area/formatFloorArea'
import {
    removePhysicalLineBreaks,
} from '../../../../../pdf/removePhysicalLineBreaks'

/*------------------------------------------------------------------------------------
 * 建物表題部Tableの1行
 *------------------------------------------------------------------------------------*/
export type BuildingTableRow = {
    // 種類
    readonly buildingType: string

    // 構造
    readonly structure: string

    // 床面積
    readonly floorArea: string

    // 原因及びその日付〔登記の日付〕
    readonly causeAndDate: string
}

/** 4つのセルから建物表題部Tableの1行を生成する。 */
export function createBuildingTableRow(
    cells: readonly string[],
): BuildingTableRow {
    if (cells.length !== 4) {
        throw new Error(
            `建物表題部Tableの列数が一致しません。` +
            `期待値: 4, 実際値: ${cells.length}`,
        )
    }

    return {
        buildingType: removePhysicalLineBreaks(cells[0]),
        structure: removePhysicalLineBreaks(cells[1]),
        // 階ごとの物理改行を論理改行へ変換する。
        floorArea: formatFloorArea(cells[2]),
        // 論理改行の判断前なので、原因日付の物理改行は残す。
        causeAndDate: cells[3],
    }
}
