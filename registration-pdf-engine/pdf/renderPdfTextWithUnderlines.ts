import {
    getDocument,
    GlobalWorkerOptions,
    OPS,
} from 'pdfjs-dist'
import type {PDFPageProxy} from 'pdfjs-dist/types/src/display/api'
import {
    collectTextLines,
    type PdfTextLine,
} from './collectTextLines'

GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
).toString()

type Matrix = [number, number, number, number, number, number]
type HorizontalSegment = [x0: number, x1: number, y: number]

const IDENTITY_MATRIX: Matrix = [1, 0, 0, 1, 0, 0]

function multiplyMatrices(left: Matrix, right: Matrix): Matrix {
    return [
        left[0] * right[0] + left[2] * right[1],
        left[1] * right[0] + left[3] * right[1],
        left[0] * right[2] + left[2] * right[3],
        left[1] * right[2] + left[3] * right[3],
        left[0] * right[4] + left[2] * right[5] + left[4],
        left[1] * right[4] + left[3] * right[5] + left[5],
    ]
}

function transformPoint(matrix: Matrix, x: number, y: number) {
    return {
        x: matrix[0] * x + matrix[2] * y + matrix[4],
        y: matrix[1] * x + matrix[3] * y + matrix[5],
    }
}

function pathDataToNumbers(pathData: unknown): number[] {
    if (!Array.isArray(pathData)) {
        return []
    }

    return pathData.flatMap((part) => {
        if (typeof part === 'number') {
            return [part]
        }

        if (part !== null && typeof part === 'object') {
            return Array.from(part as ArrayLike<number>)
        }

        return []
    })
}

async function collectHorizontalSegments(
    page: PDFPageProxy,
    horizEps = 0.35,
    maxRectHeight = 1.2,
): Promise<HorizontalSegment[]> {
    const operatorList = await page.getOperatorList()
    const segments: HorizontalSegment[] = []
    const matrixStack: Matrix[] = []
    let matrix: Matrix = [...IDENTITY_MATRIX]

    for (let index = 0; index < operatorList.fnArray.length; index += 1) {
        const operation = operatorList.fnArray[index]
        const args = operatorList.argsArray[index]

        if (operation === OPS.save) {
            matrixStack.push([...matrix])
            continue
        }

        if (operation === OPS.restore) {
            matrix = matrixStack.pop() ?? [...IDENTITY_MATRIX]
            continue
        }

        if (operation === OPS.transform && args !== null) {
            matrix = multiplyMatrices(matrix, args as Matrix)
            continue
        }

        if (operation !== OPS.constructPath || args === null) {
            continue
        }

        const paintOperation = args[0] as number
        const pathData = pathDataToNumbers(args[1])
        const points: Array<{x: number, y: number}> = []
        const strokedLines: HorizontalSegment[] = []
        let cursor = 0
        let currentPoint: {x: number, y: number} | null = null
        let subpathStart: {x: number, y: number} | null = null

        while (cursor < pathData.length) {
            const pathOperation = pathData[cursor]
            cursor += 1

            if (pathOperation === 0 || pathOperation === 1) {
                const point = transformPoint(
                    matrix,
                    pathData[cursor],
                    pathData[cursor + 1],
                )
                cursor += 2
                points.push(point)

                if (pathOperation === 0) {
                    subpathStart = point
                } else if (
                    currentPoint !== null &&
                    Math.abs(point.y - currentPoint.y) <= horizEps
                ) {
                    strokedLines.push([
                        Math.min(currentPoint.x, point.x),
                        Math.max(currentPoint.x, point.x),
                        (currentPoint.y + point.y) / 2,
                    ])
                }
                currentPoint = point
                continue
            }

            if (pathOperation === 2) {
                cursor += 6
                continue
            }

            if (pathOperation === 3) {
                cursor += 4
                continue
            }

            if (pathOperation === 4) {
                currentPoint = subpathStart
            }
        }

        if (paintOperation === OPS.stroke || paintOperation === OPS.closeStroke) {
            segments.push(...strokedLines)
            continue
        }

        const isFilled = [
            OPS.fill,
            OPS.eoFill,
            OPS.fillStroke,
            OPS.eoFillStroke,
            OPS.closeFillStroke,
            OPS.closeEOFillStroke,
        ].includes(paintOperation)

        if (isFilled && points.length > 1) {
            const xs = points.map((point) => point.x)
            const ys = points.map((point) => point.y)
            const x0 = Math.min(...xs)
            const x1 = Math.max(...xs)
            const y0 = Math.min(...ys)
            const y1 = Math.max(...ys)

            if (y1 - y0 <= maxRectHeight) {
                segments.push([x0, x1, y0])
            }
        }
    }

    return segments
}

function overlap(a0: number, a1: number, b0: number, b1: number) {
    return Math.max(0, Math.min(a1, b1) - Math.max(a0, b0))
}

function markUnderlinedGlyphs(
    line: PdfTextLine,
    spans: Array<[number, number]>,
    pad = 1,
    minAbsoluteOverlap = 0.6,
    minOverlapRatio = 0.35,
) {
    let markedText = ''
    let isUnderlined = false

    for (const glyph of line.glyphs) {
        const width = Math.max(0.01, glyph.x1 - glyph.x0)
        const threshold = Math.max(minAbsoluteOverlap, minOverlapRatio * width)
        const underlined = !glyph.isSyntheticSpace &&
            spans.some(([x0, x1]) =>
                overlap(glyph.x0, glyph.x1, x0 - pad, x1 + pad) >= threshold,
            )

        if (underlined && !isUnderlined) {
            markedText += '_'
        } else if (!underlined && isUnderlined) {
            markedText += '_'
        }

        markedText += glyph.text
        isUnderlined = underlined
    }

    if (isUnderlined) {
        markedText += '_'
    }

    return markedText
}

function renderPage(
    pageNumber: number,
    lines: readonly PdfTextLine[],
    segments: HorizontalSegment[],
    dyThreshold = 6,
    xClipMargin = 2,
) {
    const spansByLine = new Map<PdfTextLine, Array<[number, number]>>()

    for (const [segmentX0, segmentX1, segmentY] of segments) {
        let bestLine: PdfTextLine | null = null
        let bestDistance = Number.POSITIVE_INFINITY

        for (const line of lines) {
            const dy = segmentY - line.y0
            if (dy < -1 || dy > dyThreshold) {
                continue
            }

            const [cx0, cx1] = line.cx
            if (segmentX1 < cx0 - 2 || segmentX0 > cx1 + 2) {
                continue
            }

            if (Math.abs(dy) < bestDistance) {
                bestLine = line
                bestDistance = Math.abs(dy)
            }
        }

        if (bestLine === null) {
            continue
        }

        const [cx0, cx1] = bestLine.cx
        const spanX0 = Math.max(cx0 - xClipMargin, segmentX0)
        const spanX1 = Math.min(cx1 + xClipMargin, segmentX1)

        if (spanX1 - spanX0 >= 0.4) {
            const spans = spansByLine.get(bestLine) ?? []
            spans.push([spanX0, spanX1])
            spansByLine.set(bestLine, spans)
        }
    }

    return [
        `--- Page ${pageNumber} ---`,
        ...lines.map((line) =>
            markUnderlinedGlyphs(line, spansByLine.get(line) ?? []),
        ),
    ].join('\n')
}

/*------------------------------------------------------------------------------------
 * PDF_DATA の下線処理をして返す
 *------------------------------------------------------------------------------------*/
export async function renderPdfTextWithUnderlines(
    data: Uint8Array,
): Promise<string> {
    const loadingTask = getDocument({data})
    const pdf = await loadingTask.promise
    const pages: string[] = []

    try {
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
            const page = await pdf.getPage(pageNumber)
            const [lines, segments] = await Promise.all([
                collectTextLines(page),
                collectHorizontalSegments(page),
            ])
            pages.push(renderPage(pageNumber, lines, segments))
        }

        return pages.join('\n\n').trim()
    } finally {
        await loadingTask.destroy()
    }
}
