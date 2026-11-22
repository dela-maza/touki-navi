export interface FormatAreaOptions {
    // 平方メートルの単位を付加するか
    readonly includeUnit?: boolean
}

/** 用途に応じた面積の表示文字列を返す。 */
export function formatArea(
    normalizedArea: string,
    options: FormatAreaOptions = {},
): string {
    return options.includeUnit
        ? `${normalizedArea}㎡`
        : normalizedArea
}
