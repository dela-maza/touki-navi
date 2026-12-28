import { findActionAtEnd } from "../../constants/ActionType";
import { splitByRightType } from "../../constants/RightType";

/** 目的欄から切り出した権利名・末尾の動作名・その前後の原文。 */
export type PurposeChunk = {
  readonly kind: "right" | "action" | "text";
  readonly text: string;
};

/** 目的欄を権利名で分け、原文の断片は末尾の動作名でさらに切り分ける。 */
export function chunkPurposeText(text: string): readonly PurposeChunk[] {
  const parts = splitByRightType(text);
  const chunks: PurposeChunk[] = [];

  // 「１番地上権抵当権設定」は ["１番", "地上権", "", "抵当権", "設定"] になる。
  // 空文字も元の位置を占めるので、空文字を除く前の奇数番目を権利名として扱う。
  for (const [index, part] of parts.entries()) {
    if (part === "") continue;

    if (index % 2 === 1) {
      chunks.push({ kind: "right", text: part });
      continue;
    }

    const actionType = findActionAtEnd(part);
    if (actionType === null) {
      chunks.push({ kind: "text", text: part });
      continue;
    }

    // 「丁持分（順位２０番で登記した持分）移転」から末尾の「移転」だけを外す。
    // 先に「丁持分（順位２０番で登記した持分）」を追加し、次に「移転」を追加する。
    // 「設定」のように動作名だけなら、前半は空なので動作名だけを追加する。
    const beforeAction = part.slice(0, part.length - actionType.length);
    if (beforeAction !== "") {
      chunks.push({ kind: "text", text: beforeAction });
    }

    chunks.push({ kind: "action", text: actionType });
  }

  return chunks;
}
