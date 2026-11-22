import {
    PdfTextSymbolReplacement,
} from './PdfTextSymbol'

/*------------------------------------------------------------------------------------
    登記種別に依存しないPDFの外字・特殊記号を置換する。
 *------------------------------------------------------------------------------------*/
export function replacePdfTextSymbols(text: string): string {
    let replacedText = text

    for (const [rawSymbol, normalizedSymbol] of Object.entries(PdfTextSymbolReplacement)) {
        replacedText = replacedText.replaceAll(rawSymbol, normalizedSymbol)
    }

    return replacedText
}
