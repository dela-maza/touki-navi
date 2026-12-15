import {
    removePhysicalLineBreaks,
} from '../../../../../pdf/removePhysicalLineBreaks'

/*------------------------------------------------------------------------------------
 * 敷地権の表示Tableの1行
 *------------------------------------------------------------------------------------*/
export type SiteRightTableRow = {
    // 土地の符号
    readonly landSymbol: string

    // 敷地権の種類
    readonly siteRightType: string

    // 敷地権の割合
    readonly siteRightRatio: string

    // 原因及びその日付〔登記の日付〕
    readonly causeAndDate: string
}

/** 4つのセルから敷地権の表示Tableの1行を生成する。 */
export function createSiteRightTableRow(
    cells: readonly string[],
): SiteRightTableRow {
    if (cells.length !== 4) {
        throw new Error(
            `敷地権の表示Tableの列数が一致しません。` +
            `期待値: 4, 実際値: ${cells.length}`,
        )
    }

    return {
        landSymbol: removePhysicalLineBreaks(cells[0]),
        siteRightType: removePhysicalLineBreaks(cells[1]),
        siteRightRatio: removePhysicalLineBreaks(cells[2]),
        // 論理改行の判断前なので、原因日付の物理改行は残す。
        causeAndDate: cells[3],
    }
}
