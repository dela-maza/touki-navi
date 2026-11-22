import {Fragment, type ReactNode} from 'react'
import {renderRegistrationCellText} from './renderRegistrationCellText'

interface TableAreaRow {
    // 床面積の階数。地積では空文字列。
    readonly prefix: string

    // 面積の整数部または余白記号
    readonly integer: string

    // 面積の小数部
    readonly decimal: string
}

/*------------------------------------------------------------------------------------
 * 地積・床面積を不動産登記Table用のReact要素へ変換する。
 *------------------------------------------------------------------------------------*/
export function renderArea(area: string): ReactNode {

    const areaRows = area.split('\n').map(parseTableAreaRow)

    const hasPrefix = areaRows.some(row => row.prefix !== '')
    const className = hasPrefix
        ? 'area areaNumber areaNumber--withPrefix'
        : 'area areaNumber'

    return (
        <span className={className}>
            {areaRows.map((areaRow, rowIndex) => (
                <Fragment key={rowIndex}>
                    {hasPrefix && (
                        <span className="areaPrefix">
                            {areaRow.prefix === '旧' ? (
                                <span className="areaOldMark">旧</span>
                            ) : renderRegistrationCellText(areaRow.prefix)}
                        </span>
                    )}
                    <span className="areaInteger">
                        {renderRegistrationCellText(areaRow.integer)}
                    </span>
                    <span className="areaDecimal">
                        {renderRegistrationCellText(areaRow.decimal)}
                    </span>
                </Fragment>
            ))}
        </span>
    )
}

/*------------------------------------------------------------------------------------
 * 地積・階ごとの床面積を表示用の3要素へ分割する。
 *------------------------------------------------------------------------------------*/
function parseTableAreaRow(areaLine: string): TableAreaRow {
    const trimmedLine = areaLine.trim()
    const floorMatch = trimmedLine.match(
        /^(_?.+?階(?:部分)?_?)[ \u3000]*(.+)$/,
    )
    const oldAreaMatch = floorMatch ? null : trimmedLine.match(/^(旧)[ \u3000]*(.+)$/)
    const prefix = floorMatch?.[1] ?? oldAreaMatch?.[1] ?? ''
    const areaWithoutPrefix = floorMatch?.[2] ?? oldAreaMatch?.[2] ?? trimmedLine
    // PDF由来の「：」と、正規化後の「．」を同じ小数点として扱う。
    const [integer, decimal = ''] = areaWithoutPrefix.split(/[：．]/, 2)

    return {
        prefix: prefix.trim(),
        integer: integer.trim(),
        decimal: decimal.trim(),
    }
}
