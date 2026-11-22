import {PdfTextSymbol} from './PdfTextSymbol'

/** PDFの表示幅によって生じた物理改行を削除する。 */
export function removePhysicalLineBreaks(
    value: string,
): string {
    return value.replaceAll(
        PdfTextSymbol.LINE_BREAK,
        '',
    )
}
