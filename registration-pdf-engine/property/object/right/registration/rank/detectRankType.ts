import { RankType } from './RankType'

/** 順位番号欄の文字列に含まれる「付記」の数から階層を判定する。 */
export function detectRankType(rankString: string): RankType | null {
  if (!rankString.trim()) return null

  const appendixCount = rankString.match(/付記/g)?.length ?? 0

  switch (appendixCount) {
    case 0:
      return RankType.MAIN
    case 1:
      return RankType.APPENDIX
    case 2:
      return RankType.APPENDIX_OF_APPENDIX
    case 3:
      return RankType.APPENDIX_OF_APPENDIX_OF_APPENDIX
    default:
      return null
  }
}
