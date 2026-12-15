import {formatFloorArea} from '../../../../area/formatFloorArea'
import {
    removePhysicalLineBreaks,
} from '../../../../../pdf/removePhysicalLineBreaks'

/*------------------------------------------------------------------------------------
 * 一棟の建物の表示Tableの1行
 *------------------------------------------------------------------------------------*/
export type WholeBuildingTableRow = {
    // 構造
    readonly structure: string

    // 床面積
    readonly floorArea: string

    // 原因及びその日付〔登記の日付〕
    readonly causeAndDate: string
}

/** 3つのセルから一棟の建物の表示Tableの1行を生成する。 */
export function createWholeBuildingTableRow(
    cells: readonly string[],
): WholeBuildingTableRow {
    if (cells.length !== 3) {
        throw new Error(
            `一棟の建物の表示Tableの列数が一致しません。` +
            `期待値: 3, 実際値: ${cells.length}`,
        )
    }

    return {
        structure: removePhysicalLineBreaks(cells[0]),
        // 階ごとの物理改行を論理改行へ変換する。
        floorArea: formatFloorArea(cells[1]),
        // 論理改行の判断前なので、原因日付の物理改行は残す。
        causeAndDate: cells[2],
    }
}
