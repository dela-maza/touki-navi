import type {ReactNode} from 'react'
import {PdfTextSymbol} from '../../../../../../registration-pdf-engine/pdf/PdfTextSymbol'

const GRID_TEXT_TOKEN_PATTERN = new RegExp(
    `(${escapeRegExp(PdfTextSymbol.DELETED_MARGIN)}|` +
    `${escapeRegExp(PdfTextSymbol.MARGIN)}|` +
    `_[^_]+_|` +
    `${escapeRegExp(PdfTextSymbol.LINE_BREAK)}|` +
    `．)`,
    'g',
)

type RenderTableCellTextOptions = {
    // 不動産登記では面積の小数点を「：」として表示する。
    readonly convertFullWidthPeriodToColon?: boolean
}

/** 正規表現内で特殊な意味を持つ文字をエスケープする。 */
function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/*------------------------------------------------------------------------------------
 * PDF解析文字列を不動産登記Table用のReact要素へ変換する。
 *------------------------------------------------------------------------------------*/
export function renderRegistrationCellText(
    value: string,
    {
        convertFullWidthPeriodToColon = true,
    }: RenderTableCellTextOptions = {},
): ReactNode {
    return value
        .split(GRID_TEXT_TOKEN_PATTERN)
        .filter(token => token !== '')
        .map((token, tokenIndex) => {
            if (token === PdfTextSymbol.LINE_BREAK) {
                return <br key={tokenIndex}/>
            }

            if (token === '．' && convertFullWidthPeriodToColon) {
                return '：'
            }

            if (token === PdfTextSymbol.MARGIN) {
                return (
                    <span key={tokenIndex} className="margin">
                        余白
                    </span>
                )
            }

            if (token === PdfTextSymbol.DELETED_MARGIN) {
                return (
                    <span key={tokenIndex} className="margin">
                        余白削除
                    </span>
                )
            }

            if (token.startsWith('_') && token.endsWith('_')) {
                return (
                    <u key={tokenIndex} className="deleteLine">
                        {replaceHalfWidthSpaces(token.slice(1, -1))}
                    </u>
                )
            }

            return replaceHalfWidthSpaces(token)
        })
}

/** Table内の半角スペースを全角スペースへ変換する。 */
function replaceHalfWidthSpaces(value: string): string {
    return value.replaceAll(' ', '　')
}
