import {
    formatCommonPdfText,
} from '../../../pdf/formatCommonPdfText'

// 共同担保目録の外字は、U+E178から五十音順で連続している。
const JOINT_COLLATERAL_KANA =
    'あいうえお' +
    'かきくけこ' +
    'さしすせそ' +
    'たちつてと' +
    'なにぬねの' +
    'はひふへほ' +
    'まみむめも' +
    'やゆよ' +
    'らりるれろ' +
    'わをん'
const JOINT_COLLATERAL_KANA_START_CODE_POINT = 0xE178

export function formatPdfText(text: string): string {
    let formattedText = formatCommonPdfText(text)
        // 以下は不動産登記固有のSection境界。
        // 同じ外枠内にある表題部を、解析上の独立したSectionへ分割する。
        .replace(
            /(┃[^\n]*（敷地権の目的である土地の表示）)/g,
            '┗┛\n┏┓\n$1',
        )
        .replace(
            /(┃[^\n]*（敷地権の表示）)/g,
            '┗┛\n┏┓\n$1',
        )
        .replace(
            /(┃[ \u3000]*所[ \u3000]*有[ \u3000]*者[ \u3000]*│)/g,
            '┗┛\n┏┓\n$1',
        )

    formattedText = replaceJointCollateralKanaSymbols(formattedText)

    return formattedText
}

/** 共同担保目録の「あ」から「ん」までの外字を丸括弧付きの仮名へ置換する。 */
function replaceJointCollateralKanaSymbols(text: string): string {
    return text.replace(/[\uE178-\uE1A5]/g, rawSymbol => {
        const kanaIndex =
            rawSymbol.codePointAt(0)! -
            JOINT_COLLATERAL_KANA_START_CODE_POINT

        return `（${JOINT_COLLATERAL_KANA[kanaIndex]}）`
    })
}
