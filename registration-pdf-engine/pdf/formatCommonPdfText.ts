import {removePdfPageSeparators} from './removePdfPageSeparators'
import {replacePdfTextSymbols} from './replacePdfTextSymbols'


/** 登記種別に共通するPDF文字列の物理的な表現を正規化し、半角空白を全角空白に統一する。 */
export function formatCommonPdfText(text: string): string {
    const formattedText = removePdfPageSeparators(text)
        .replaceAll(' ', '　')
        .replace(/━+/g, '━')
        .replace(/┃　+①/g, '┃①')
        .replace(/[┯┷┴┬┨─┼]/g, '')
        .replace(/━/g, '')

    return replacePdfTextSymbols(formattedText)
}
