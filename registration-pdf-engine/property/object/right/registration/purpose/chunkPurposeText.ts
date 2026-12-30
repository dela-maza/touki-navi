import { findActionAtEnd, splitByActionType } from "../../constants/ActionType";
import { findRightAtStart, splitByRightType } from "../../constants/RightType";
import { RankReference } from "./rank/RankReference";

/**
 * 目的欄を権利名・動作名・範囲表記・「持分」・分数・順位・全角の括弧・読点で分け、断片を記載順に返す。
 * 「１番地上権（乙某持分）抵当権設定」→["１番", "地上権", "（", "乙某", "持分", "）", "抵当権", "設定"]。
 */
export function chunkPurposeText(text: string): string[] {
  const rightParts = splitByRightType(text);
  const actionParts = rightParts.map(splitByActionType).flat();
  const scopeParts = actionParts.map((part) => part.split(/(全部|一部)/u)).flat();
  const shareParts = scopeParts.map((part) => part.split(/(持分)/u)).flat();
  const fractionParts = shareParts
    .map((part) => part.split(/([０-９]+分の[０-９]+)/u))
    .flat();
  const rankParts = fractionParts.map(RankReference.splitByRank).flat();
  const chunks = rankParts.flatMap((part) => {
    // 「２０番（あ）」の同順位記号は順位と一緒に残す。
    if (RankReference.canCreateFromText(part)) return [part];

    return part.split(/([（）、])/u);
  });
  return chunks.filter((chunk) => chunk !== "");
}

export type PurposeChunk = {
  readonly kind:
    | "action"
    | "right"
    | "rank"
    | "acquisition"
    | "scope"
    | "share"
    | "fraction"
    | "separator"
    | "text";
  readonly text: string;
};

/** 各チャンクの表記から、動作・権利名・順位・取得順位の末尾・範囲表記・持分・分数・区切り記号を分類する。 */
export function classifyPurposeChunks(
  chunks: readonly string[],
): PurposeChunk[] {
  return chunks.map((text): PurposeChunk => {
    if (text === "、" || text === "（" || text === "）") {
      return { kind: "separator", text };
    }
    if (findRightAtStart(text) === text) return { kind: "right", text };
    if (findActionAtEnd(text) === text) return { kind: "action", text };
    if (text === "全部" || text === "一部") return { kind: "scope", text };
    if (text === "持分") return { kind: "share", text };
    if (RankReference.canCreateFromText(text)) return { kind: "rank", text };
    if (/^[０-９]+分の[０-９]+$/u.test(text)) {
      return { kind: "fraction", text };
    }

    // 「順位２０番、３１番で登記した持分」は「３１番で登記した持分」に取得順位の印を付ける。
    if (text.includes("登記した持分")) {
      return { kind: "acquisition", text };
    }

    return { kind: "text", text };
  });
}
