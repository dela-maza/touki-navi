import {removePdfPageSeparators} from './removePdfPageSeparators'
import {replacePdfTextSymbols} from './replacePdfTextSymbols'


/*------------------------------------------------------------------------------------
    登記種別に依存しない、PDF文字列の物理的な表現だけを正規化する。
    Sectionの意味や境界はproperty/commercial層で扱う。
 *------------------------------------------------------------------------------------*/
export function formatCommonPdfText(text: string): string {
    let formattedText = removePdfPageSeparators(text)
        .replace(/━+/g, '━')
        .replace(/┃[ \u3000]+①/g, '┃①')
        .replace(/[┯┷┴┬┨─┼]/g, '')
        .replace(/━/g, '')

    return replacePdfTextSymbols(formattedText)
}
