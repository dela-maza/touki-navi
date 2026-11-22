import type {
    PDFPageProxy,
    TextItem,
} from 'pdfjs-dist/types/src/display/api'

/*------------------------------------------------------------------------------------
    PDF上の1文字と、その横位置
 *------------------------------------------------------------------------------------*/
export interface PdfGlyph {
    readonly x0: number
    readonly x1: number
    readonly text: string

    // TextItem間の座標差から補った空白か
    readonly isSyntheticSpace: boolean
}

/*------------------------------------------------------------------------------------
    PDF上の1行
 *------------------------------------------------------------------------------------*/
export interface PdfTextLine {
    readonly text: string
    readonly y0: number
    readonly cx: readonly [number, number]
    readonly glyphs: readonly PdfGlyph[]
}

/*------------------------------------------------------------------------------------
    TextItemを1文字単位の位置情報へ分割する。
 *------------------------------------------------------------------------------------*/
function textItemToGlyphs(item: TextItem): PdfGlyph[] {
    const characters = Array.from(item.str)

    if (characters.length === 0) {
        return []
    }

    const isWhitespaceOnly = item.str.trim() === ''
    const fontSize = item.height > 0
        ? item.height
        // PDF.jsが空白TextItemのheightを0として返す場合は、変換行列から補う。
        : Math.hypot(item.transform[0], item.transform[1])
    const visualCharacterCount = isWhitespaceOnly && fontSize > 0
        // strが空白1文字でも、widthに複数文字分の字下げが含まれる場合がある。
        ? Math.max(characters.length, Math.round(item.width / fontSize))
        : characters.length
    const visualCharacters = isWhitespaceOnly
        ? Array.from(
            {length: visualCharacterCount},
            () => characters[0] ?? ' ',
        )
        : characters
    const x0 = item.transform[4]
    const characterWidth = item.width / visualCharacters.length

    return visualCharacters.map((text, index) => ({
        x0: x0 + characterWidth * index,
        x1: x0 + characterWidth * (index + 1),
        text,
        isSyntheticSpace: false,
    }))
}

/*------------------------------------------------------------------------------------
    隣接するTextItem間のx座標差から、PDF上に見える空白を復元する。

    PDFではインデントが空白文字ではなく、次のTextItemのx座標として
    記録される場合がある。その座標差を、その行の文字幅で空白数へ戻す。
 *------------------------------------------------------------------------------------*/
function restoreSpacesBetween(
    previousItem: TextItem,
    currentItem: TextItem,
): PdfGlyph[] {
    const previousCharacters = Array.from(previousItem.str)
    const currentCharacters = Array.from(currentItem.str)

    if (previousCharacters.length === 0 || currentCharacters.length === 0) {
        return []
    }

    const previousCharacterWidth =
        previousItem.width / previousCharacters.length
    const currentCharacterWidth =
        currentItem.width / currentCharacters.length
    const referenceCharacterWidth = Math.min(
        previousCharacterWidth,
        currentCharacterWidth,
    )

    if (referenceCharacterWidth <= 0) {
        return []
    }

    const previousX1 = previousItem.transform[4] + previousItem.width
    const currentX0 = currentItem.transform[4]
    const gap = currentX0 - previousX1

    // 半文字未満の差は、PDF内部の座標誤差として扱う。
    if (gap < referenceCharacterWidth * 0.5) {
        return []
    }

    const spaceCount = Math.round(gap / referenceCharacterWidth)

    return Array.from({length: spaceCount}, (_, index) => ({
        x0: previousX1 + referenceCharacterWidth * index,
        x1: previousX1 + referenceCharacterWidth * (index + 1),
        text: ' ',
        isSyntheticSpace: true,
    }))
}

/*------------------------------------------------------------------------------------
    PDF.jsのTextItemを行単位にまとめ、x座標で表現された空白を復元する。
 *------------------------------------------------------------------------------------*/
export async function collectTextLines(
    page: PDFPageProxy,
): Promise<readonly PdfTextLine[]> {
    const content = await page.getTextContent()
    const lines: PdfTextLine[] = []
    let glyphs: PdfGlyph[] = []
    let text = ''
    let y0 = 0
    let previousItem: TextItem | null = null

    function completeLine() {
        if (text.trim().length === 0 || glyphs.length === 0) {
            glyphs = []
            text = ''
            previousItem = null
            return
        }

        lines.push({
            text: text.trimEnd(),
            y0,
            cx: [glyphs[0].x0, glyphs[glyphs.length - 1].x1],
            glyphs,
        })
        glyphs = []
        text = ''
        previousItem = null
    }

    for (const contentItem of content.items) {
        if (!('str' in contentItem)) {
            continue
        }

        const item = contentItem as TextItem
        const itemY0 = item.transform[5] - item.height * 0.2

        if (glyphs.length > 0 && Math.abs(itemY0 - y0) > 2) {
            completeLine()
        }

        if (glyphs.length === 0) {
            y0 = itemY0
        }

        const restoredSpaces = previousItem === null
            ? []
            : restoreSpacesBetween(previousItem, item)

        const itemGlyphs = textItemToGlyphs(item)

        text += restoredSpaces.map((space) => space.text).join('')
        text += itemGlyphs.map((glyph) => glyph.text).join('')
        glyphs.push(...restoredSpaces, ...itemGlyphs)
        previousItem = item

        if (item.hasEOL) {
            completeLine()
        }
    }

    completeLine()
    return lines
}
