/** 主登記・付記登記の各順位番号に同順位記号があれば、その記号を返す。 */
export function getSameRankSymbol(originalText: string): string | null {
  const text = originalText.replace(/[\s↩_]/g, '')
  return text.match(/(（[^（）]+）)$/)?.[1] ?? null
}
