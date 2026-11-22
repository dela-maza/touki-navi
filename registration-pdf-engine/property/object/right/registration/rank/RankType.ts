/** 順位番号欄に表れた付記登記の階層。 */
export const RankType = {
  MAIN: '主登記',
  APPENDIX: '付記登記',
  APPENDIX_OF_APPENDIX: '付記の付記登記',
  APPENDIX_OF_APPENDIX_OF_APPENDIX: '付記の付記の付記登記',
} as const

export type RankType = typeof RankType[keyof typeof RankType]
