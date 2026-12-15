/** 順位番号欄に表れた付記登記の階層。 */
export const RankType = {
  MAIN: "主登記",
  APPENDIX: "付記登記",
  APPENDIX_OF_APPENDIX: "付記の付記登記",
  APPENDIX_OF_APPENDIX_OF_APPENDIX: "付記の付記の付記登記",
} as const;

export type RankType = (typeof RankType)[keyof typeof RankType];

/** 順位番号欄を階層ごとに分けた一要素。 */
export type RankItem = {
  // 付記1号の付記1号の付記1号を分割し、RankItemの配列とする
  readonly type: RankType;
  readonly value: string;
};

const APPENDIX_TYPES = [
  RankType.APPENDIX,
  RankType.APPENDIX_OF_APPENDIX,
  RankType.APPENDIX_OF_APPENDIX_OF_APPENDIX,
] as const;

/** 一つの順位番号欄。原文と階層ごとの番号を保持する。 */
export class Rank {
  private constructor(
    readonly originalText: string,
    readonly items: readonly RankItem[],
  ) {}

  static fromText(originalText: string): Rank | null {
    const text = originalText.replace(/[\s↩_]/g, "");

    if (/^[０-９]+(?:（[^（）]+）)?$/.test(text)) {
      const items: RankItem[] = [{ type: RankType.MAIN, value: text }];
      return new Rank(originalText, items);
    }

    const parts = text.split("の");
    if (
      parts.length > APPENDIX_TYPES.length ||
      !parts.every((part) => /^付記[０-９]+号(?:（[^（）]+）)?$/.test(part))
    ) {
      return null;
    }

    const items = parts.map((value, index) => ({
      type: APPENDIX_TYPES[index],
      value,
    }));
    return new Rank(originalText, items);
  }

  get isMain(): boolean {
    return this.items[0]?.type === RankType.MAIN;
  }
}
