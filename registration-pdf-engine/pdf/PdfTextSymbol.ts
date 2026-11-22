/** PDF解析後に使用する特殊記号 */
export const PdfTextSymbol = {
    MARGIN: '[margin]',
    DELETED_MARGIN: '[deletedMargin]',
    LINE_BREAK: '↩',
    // 縦向き括弧で囲まれた順位番号の開始・終了
    VERTICAL_GROUP_START: '〈',
    VERTICAL_GROUP_END: '〉',
} as const

/** PDF内の特殊文字と解析用記号の対応 */
export const PdfTextSymbolReplacement = {
    // 登記情報PDFで「遡」を表す外字
    '': '遡',
    // 登記情報PDFで「茨」を表す外字
    '': '茨',
    // 登記情報PDFで「旧」を表す外字（U+E239）
    '': '旧',
    // このPDFで「舛」を表す外字（U+EDE7）
    '': '舛',
    '': PdfTextSymbol.MARGIN,
    // 余白抹消
    '': PdfTextSymbol.DELETED_MARGIN,
    // 登記情報PDFで縦向き括弧を構成する外字列
    '': PdfTextSymbol.VERTICAL_GROUP_START,
    '': PdfTextSymbol.VERTICAL_GROUP_END,
} as const
