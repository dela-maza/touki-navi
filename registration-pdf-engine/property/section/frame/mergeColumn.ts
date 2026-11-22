import {PdfTextSymbol} from '../../../pdf/PdfTextSymbol'

/*------------------------------------------------------------------------------------
     一列づつ、文字列の結合をして返す
 *------------------------------------------------------------------------------------*/
export function mergeColumn(
    cells: readonly string[],
    separator: string = PdfTextSymbol.LINE_BREAK,
): string {

    return cells
        // ノーマライズ
        .map(normalizeContinuationCell)
        // 空行ではないか
        .filter(cell => cell !== '')
        // 取得した列を結合して返す
        .join(separator)
}

/*------------------------------------------------------------------------------------
    継続行の空欄（面積：）を表す記号を空文字へ変換する。
 *------------------------------------------------------------------------------------*/
function normalizeContinuationCell(cell: string): string {

    return cell === '：' ? '' : cell
}
