/** PDFの文字列に、下線を表す `_` マーカーが含まれるかを返す。 */
export function hasCancellationMark(text: string): boolean {
  return text.includes("_");
}
