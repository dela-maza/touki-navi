import { findActionAtEnd, splitByActionType } from "../../../constants/ActionType";
import { findRightAtStart, splitByRightType } from "../../../constants/RightType";
import { RankReference } from "../rank/RankReference";

/**
 * 目的欄を権利名・動作名・範囲表記・持分の指定語・分数・甲区と乙区・順位番号・「順位」・全角の括弧・読点で分け、断片を記載順に返す。
 * 「１番地上権（乙某持分）抵当権設定」→["１番", "地上権", "（", "乙某", "持分", "）", "抵当権", "設定"]。
 * @param text 目的欄の原文。
 * @returns 記載順に分割した文字列。空文字は含めない。
 */
export function chunkPurposeText(text: string): string[] {
  const rightParts = splitByRightType(text);
  const actionParts = rightParts.map(splitByActionType).flat();
  const scopeParts = actionParts
    .map((part) => part.split(/(全部|一部)/u))
    .flat();
  const shareParts = scopeParts.map((part) => part.split(/(持分)/u)).flat();
  const shareQualifierParts = shareParts
    .map((part) => part.split(/(を除く|共有者全員)/u))
    .flat();
  const fractionParts = shareQualifierParts
    .map((part) => part.split(/([０-９]+分の[０-９]+)/u))
    .flat();
  const sectionParts = fractionParts
    .map((part) => part.split(/(甲区|乙区)/u))
    .flat();
  const rankParts = sectionParts.map(RankReference.splitByRank).flat();
  const chunks = rankParts.flatMap((part) => {
    // 「２０番（あ）」の同順位記号は順位と一緒に残す。
    if (RankReference.canCreateFromText(part)) return [part];

    return part.split(/([（）、]|順位)/u);
  });
  return chunks.filter((chunk) => chunk !== "");
}

export type PurposeChunk = {
  readonly kind:
    | "action" // 「設定」「変更」「抹消」などの動作
    | "right" // 「抵当権」「地上権」などの権利名
    | "rank" // 「１番」「２０番（あ）」などの順位番号
    | "rankSymbol" // 「順位」の文字
    | "sectionType" // 「甲区」「乙区」の文字
    | "acquisition" // 「順位２０番で登記した持分」のような、後続の権利の分数を拾う取得順位の印
    | "scope" // 「全部」「一部」の文字
    | "shareSymbol" // 「持分」の文字
    | "exceptSymbol" // 「を除く」の文字
    | "allCoOwnersSymbol" // 「共有者全員」の文字
    | "fraction" // 「４分の１」のような分数
    | "separator" // 括弧外の読点・括弧の文字
    | "text";
  readonly text: string;
};

/**
 * 各チャンクの表記から値と定型の目印を分類する。
 * @param chunks 目的欄から記載順に切り出した文字列。
 * @returns 順位番号・区分・持分や除外の指定語などに kind を付けたチャンク配列。
 */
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
    if (text === "持分") return { kind: "shareSymbol", text };
    if (text === "を除く") return { kind: "exceptSymbol", text };
    if (text === "共有者全員") return { kind: "allCoOwnersSymbol", text };
    if (text === "順位") return { kind: "rankSymbol", text };
    if (text === "甲区" || text === "乙区") {
      return { kind: "sectionType", text };
    }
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
