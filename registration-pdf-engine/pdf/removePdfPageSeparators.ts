/** PDF文字抽出時に付けたページ区切り行を削除する。 */
export function removePdfPageSeparators(text: string): string {
    return text.replace(/(?:^|\n)--- Page \d+ ---\n?/g, '')
}
