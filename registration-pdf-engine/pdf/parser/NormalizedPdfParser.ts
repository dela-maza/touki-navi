export interface NormalizedPdfResult {
    // 正規化済みPDF文字列
    readonly normalizedPdfText: string

    // セクション単位に分割した文字列
    readonly rawSectionTexts: readonly string[]
}

/*------------------------------------------------------------------------------------
 * 正規化済みPDFパーサー
 *------------------------------------------------------------------------------------*/
export class NormalizedPdfParser {

    static parse(normalizedPdfText: string,): NormalizedPdfResult {

        return {
            normalizedPdfText,
            rawSectionTexts: this.splitSections(normalizedPdfText),
        }
    }

    private static splitSections(normalizedPdfText: string,): readonly string[] {

        return [...normalizedPdfText.matchAll(/┏┓(?<section>.*?)┗┛/gs)]
            .map((match) => match.groups?.section.trim() ?? '')
            .filter((sectionText) => sectionText.length > 0)
    }
}
