import {removeSpaces} from '../../../../shared/text/removeSpaces'

/*------------------------------------------------------------------------------------
 * FixFrame
 *------------------------------------------------------------------------------------*/
export class FixFrame {

    // FixFrame名（調製・地図番号・筆界特定など）
    readonly label: string

    // 固定値
    readonly value: string

    constructor(
        label: string,
        value: string,
    ) {
        this.label = label
        this.value = value
    }

    /*------------------------------------------------------------------------------------
     * labelに対応する固定値を取得してFixFrameを生成する。
     *------------------------------------------------------------------------------------*/
    static fromRawSectionText(
        rawSectionText: string,
        label: string,
    ): FixFrame {
        const textWithoutSpaces = removeSpaces(rawSectionText)
        const labelWithoutSpaces = removeSpaces(label) // '調整' , '地図番号' , '筆界特定' など
        const pattern = new RegExp(
            `[┃│]${labelWithoutSpaces}│(.+?)[┃│]`,
        )
        const match = textWithoutSpaces.match(pattern)

        if (!match) {
            throw new Error(`FixFrame「${labelWithoutSpaces}」を取得できません。`)
        }

        return new FixFrame(labelWithoutSpaces, match[1])
    }

    /*------------------------------------------------------------------------------------
     * 複数の物理行にまたがる固定値を取得してFixFrameを生成する。
     *------------------------------------------------------------------------------------*/
    static fromMultilineRawSectionText(
        rawSectionText: string,
        label: string,
    ): FixFrame {
        const textWithoutSpaces = removeSpaces(rawSectionText)
        const labelWithoutSpaces = removeSpaces(label)
        const pattern = new RegExp(
            `(┃${labelWithoutSpaces}│.+?)(?:\\n┠|\\n┗|$)`,
            's',
        )
        const match = textWithoutSpaces.match(pattern)

        if (!match) {
            throw new Error(
                `複数行FixFrame「${labelWithoutSpaces}」を取得できません。`,
            )
        }

        const values = match[1]
            .split(/\r?\n/) // ? は、直前の文字が「0回または1回」 \n と \r\n の両方で分割可能にする
            .map(rawLine => FixFrame.pickMultilineValue(rawLine))

        return new FixFrame(labelWithoutSpaces, values.join(''))
    }

    /*------------------------------------------------------------------------------------
     * 複数行FixFrameの1本の物理行から値を取得する。
     *------------------------------------------------------------------------------------*/
    private static pickMultilineValue(rawLine: string): string {
        const match = rawLine.match(/^┃(.*)┃$/)

        if (!match) {
            throw new Error(`複数行FixFrameの行を解析できません: ${rawLine}`)
        }

        const cells = match[1].split('│')

        if (cells.length !== 2) {
            throw new Error(
                `複数行FixFrameの列数が一致しません。` +
                `期待値: 2, 実際値: ${cells.length}`,
            )
        }

        return cells[1]
    }
}
