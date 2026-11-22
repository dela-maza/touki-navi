import {PdfTextSymbol} from '../../pdf/PdfTextSymbol'

/** 階ごとの床面積を論理改行で区切る。 */
export function formatFloorArea(
    floorArea: string,
): string {
    return floorArea.replaceAll(
        PdfTextSymbol.LINE_BREAK,
        '\n',
    )
}
