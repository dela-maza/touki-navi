import type { RightTableRow } from '../../../../section/right/RightTableRow'
import { detectRankType } from './detectRankType'
import { RankType } from './RankType'

const rankTypes = [
  RankType.MAIN,
  RankType.APPENDIX,
  RankType.APPENDIX_OF_APPENDIX,
  RankType.APPENDIX_OF_APPENDIX_OF_APPENDIX,
] as const

/** 一つの順位番号欄と、物理テーブル内での位置。 */
export type RankAncestor = {
  readonly tableRowIndex: number
  readonly rankString: string
  readonly rankType: RankType
}

/**
 * 対象行から親を遡り、主登記から対象行までの経路を返す。
 * 親がない、または途中の階層が判定できない場合は null を返す。
 */
export function findRankPath(
  rows: readonly RightTableRow[],
  tableRowIndex: number,
): readonly RankAncestor[] | null {
  if (!Number.isInteger(tableRowIndex) || tableRowIndex < 0) return null

  const row = rows[tableRowIndex]
  if (!row) return null

  const rankType = detectRankType(row.rankNumber)
  if (!rankType) return null

  const current: RankAncestor = {
    tableRowIndex,
    rankString: row.rankNumber,
    rankType,
  }

  // 主登記に着いたら親を探さず、経路の先頭として返す。
  if (rankType === RankType.MAIN) return [current]

  const parentDepth = rankTypes.indexOf(rankType) - 1

  // 物理テーブルの行を上方向に調べ、一段浅い最初の行を親とする。
  for (let index = tableRowIndex - 1; index >= 0; index--) {
    const candidateType = detectRankType(rows[index].rankNumber)
    if (!candidateType) return null

    const candidateDepth = rankTypes.indexOf(candidateType)
    if (candidateDepth === parentDepth) {
      const parentPath = findRankPath(rows, index)
      return parentPath ? [...parentPath, current] : null
    }

    // 必要な親の階層を越えたので、この登記の枠内には親がない。
    if (candidateDepth < parentDepth) return null
  }

  return null
}
