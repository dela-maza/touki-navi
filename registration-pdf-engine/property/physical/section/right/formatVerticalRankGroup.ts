import {PdfTextSymbol} from '../../../../pdf/PdfTextSymbol'

/**
 * 順位番号欄の縦向き括弧（順位変更）を、読みやすい1行の表現に変換する。
 *
 * PDF上の括弧は複数の物理行で描画され、括弧自体にも
 * 下線が重っている。数字の下線と括弧の外側にある改行は保持する。
 */
export function formatVerticalRankGroup(rankNumber: string): string {
    const lineBreak = PdfTextSymbol.LINE_BREAK
    const groupStart = PdfTextSymbol.VERTICAL_GROUP_START
    const groupEnd = PdfTextSymbol.VERTICAL_GROUP_END

    return rankNumber
        // 括弧自体に検出された下線は意味情報ではない。
        .replaceAll(`_${groupStart}_`, groupStart)
        .replaceAll(`_${groupEnd}_`, groupEnd)
        // 括弧と内部の順位番号の間にある物理改行を除去する。
        .replaceAll(`${groupStart}${lineBreak}`, groupStart)
        .replaceAll(`${lineBreak}${groupEnd}`, groupEnd)
}
