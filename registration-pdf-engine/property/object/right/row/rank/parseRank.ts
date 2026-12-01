import type { Rank } from "./Rank";
import { RankType } from "./RankType";

const APPENDIX_TYPES = [
  RankType.APPENDIX,
  RankType.APPENDIX_OF_APPENDIX,
  RankType.APPENDIX_OF_APPENDIX_OF_APPENDIX,
] as const;

/** 順位番号欄の空白・物理改行・下線記号を解析用に除き、各階層の記載を Rank にする。 */
export function parseRank(originalText: string): Rank | null {
  const text = originalText.replace(/[\s↩_]/g, "");

  if (/^[０-９]+(?:（[^（）]+）)?$/.test(text)) {
    // 主登記の場合
    return {
      originalText,
      items: [{ type: RankType.MAIN, value: text }],
    };
  }

  const parts = text.split("の");
  if (
    // 付記登記の場合
    parts.length > APPENDIX_TYPES.length ||
    !parts.every((part) => /^付記[０-９]+号(?:（[^（）]+）)?$/.test(part))
  ) {
    return null;
  }

  return {
    originalText,
    items: parts.map((value, index) => ({
      type: APPENDIX_TYPES[index],
      value,
    })),
  };
}
