import {mergeColumn} from './mergeColumn'
import {removeSpaces} from '../../../../shared/text/removeSpaces'
import {
    removePhysicalLineBreaks,
} from '../../../pdf/removePhysicalLineBreaks'

export type RowFrameItem = {
    // 登記事項
    readonly registrationMatter: string

    // 原因及びその日付〔登記の日付〕
    readonly causeAndDate: string
}

/*------------------------------------------------------------------------------------
    RowFrame
 *------------------------------------------------------------------------------------*/
export class RowFrame {

    // RowFrame名（所在・家屋番号など）
    readonly label: string

    // 変更履歴
    readonly rows: readonly RowFrameItem[]

    /*------------------------------------------------------------------------------------
        コンストラクター
    *------------------------------------------------------------------------------------*/
    constructor(
        label: string,
        rows: readonly RowFrameItem[],
    ) {
        this.label = label
        this.rows = rows
    }

    /*------------------------------------------------------------------------------------
         変更履歴の最後にある現在の登記事項を返す。
     *------------------------------------------------------------------------------------*/
    get current(): string {
        const current = this.rows.at(-1)

        if (current === undefined) {
            throw new Error(
                `RowFrame「${this.label}」の現在値を取得できません。`,
            )
        }

        // 最後の登記事項に下線がある場合、現在値とは扱えない。
        if (current.registrationMatter.includes('_')) {
            throw new Error(
                `RowFrame「${this.label}」の現在値に下線が残っています。`,
            )
        }

        return current.registrationMatter
    }

    /*------------------------------------------------------------------------------------
    labelに対応するRowFrame部分を抽出してRowFrameを生成する。
    *------------------------------------------------------------------------------------*/
    static fromRawSectionText(
        rawSectionText: string,
        label: string,
    ): RowFrame {
        // RowFrameは空白を意味のないレイアウト情報として扱う。
        const textWithoutSpaces = removeSpaces(rawSectionText)
        const labelWithoutSpaces = removeSpaces(label)
        const rowFrameText = RowFrame.pickRowFrameText(
            textWithoutSpaces,
            labelWithoutSpaces,
        )
        const rows = RowFrame.splitRawRows(rowFrameText)
            .map(RowFrame.parseRawRow)
            .map(RowFrame.mergeRawRowLines)

        return new RowFrame(labelWithoutSpaces, rows)
    }

    // labelから次の┠までにあるRowFrame部分を取得する。
    private static pickRowFrameText(
        rawSectionText: string,
        label: string,
    ): string {
        const pattern = new RegExp(
            `(┃${label}│.+?)\\n┠`,
            's',
        )
        const match = rawSectionText.match(pattern)

        if (!match) {
            throw new Error(`RowFrame「${label}」を取得できません。`)
        }

        return match[1].trim()
    }

    // ├で区切られた変更履歴へ分割する。
    private static splitRawRows(rowFrameText: string,): readonly string[] {

        return rowFrameText
            .split(/\r?\n┃├\r?\n/)
            .map(rawRow => rawRow.trim())
            .filter(Boolean)
    }

    /** 1件の変更履歴を物理行ごとのセルへ分割する。 */
    private static parseRawRow(rawRow: string,):

        readonly (readonly string[])[] {
        return rawRow
            .split(/\r?\n/)
            .map(rawLine => RowFrame.parseRawLine(rawLine.trim()))
    }

    /** 1本の物理行を、見出し・値・原因日付の3列へ分割する。 */
    private static parseRawLine(
        rawLine: string,
    ): readonly string[] {
        const match = rawLine.match(/^┃(.*)┃$/)

        if (!match) {
            throw new Error(`RowFrameの行を解析できません: ${rawLine}`)
        }

        const cells = match[1]
            .split('│')
            .map(cell => cell.trim())

        if (cells.length !== 3) {
            throw new Error(
                `RowFrameの列数が一致しません。` +
                `期待値: 3, 実際値: ${cells.length}`,
            )
        }

        return cells
    }

    /** 複数の物理行を1件の変更履歴へまとめる。 */
    private static mergeRawRowLines(
        rawRowLines: readonly (readonly string[])[],
    ): RowFrameItem {
        // 2列目が値、3列目が原因日付。1列目の見出しは使用しない。
        const registrationMatters = rawRowLines.map(line => line[1])
        const causesAndDates = rawRowLines.map(line => line[2])

        return {
            registrationMatter: removePhysicalLineBreaks(mergeColumn(registrationMatters)),
            causeAndDate: mergeColumn(causesAndDates),
        }
    }
}
