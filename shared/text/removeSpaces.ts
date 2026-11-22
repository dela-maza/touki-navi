/** PDF由来の文字列から半角・全角スペースを除去し、改行は保持する。 */
export function removeSpaces(value: string): string {
    return value.replace(/[ \u3000]/g, '')
}
