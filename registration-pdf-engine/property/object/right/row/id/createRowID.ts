import { toHalfWidthDigits } from '../../../../../../shared/text/convertDigits'
import type { Rank } from '../rank/Rank'
import { RankType } from '../rank/RankType'

const APPENDIX_TYPES = [
  // Rank.items の 1 番目、2 番目、3 番目に許される種類を順番に並べる。
  RankType.APPENDIX,
  RankType.APPENDIX_OF_APPENDIX,
  RankType.APPENDIX_OF_APPENDIX_OF_APPENDIX,
] as const

/**
 * 順位番号から階層型の ID を作る。
 * 例: 「１」→「1」、「付記２号」（主登記 1 の下）→「1-2」、
 * 「付記２号の付記３号」→「1-2-3」。原文の全角数字は Rank に残す。
 */
export function createRowID(rank: Rank, currentMainNumber: string | null): string | null {
  const { items } = rank

  // 主登記には親がない。番号を ID にし、同順位記号があればその後ろに付ける。
  // 例: 「１」→「1」、「１（あ）」→「1（あ）」。
  if (items.length === 1 && items[0].type === RankType.MAIN) {
    return /^[０-９]+(?:（[^（）]+）)?$/.test(items[0].value)
      ? toHalfWidthDigits(items[0].value)
      : null
  }

  // ここからは付記登記。親となる主登記 ID がない場合は ID を作れない。
  // 主登記の同順位記号は currentMainNumber に含まれる。
  // 付記登記自身にも同順位記号があれば、その付記番号にだけ付ける。
  // 現在扱う付記の深さは、上の APPENDIX_TYPES に並べた 3 階層まで。
  if (!currentMainNumber || items.length === 0 || items.length > APPENDIX_TYPES.length) {
    return null
  }

  const appendixNumbers: string[] = []
  for (const [index, item] of items.entries()) {
    // 1 番目は付記、2 番目は付記の付記、という順番であることを確認する。
    if (item.type !== APPENDIX_TYPES[index]) return null

    // 「付記２号（あ）」を一つの順位として確認し、接頭語と「号」だけを除く。
    if (!/^付記[０-９]+号(?:（[^（）]+）)?$/.test(item.value)) return null
    appendixNumbers.push(toHalfWidthDigits(item.value.replace(/^付記/, '').replace('号', '')))
  }

  // 主登記「1」と付記番号「2」「3」をつなぐと「1-2-3」になる。
  return `${toHalfWidthDigits(currentMainNumber)}-${appendixNumbers.join('-')}`
}
