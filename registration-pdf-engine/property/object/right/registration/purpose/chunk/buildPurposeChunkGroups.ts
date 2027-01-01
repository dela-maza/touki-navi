import type { PurposeChunk } from "./chunkPurposeText";
import { PurposeParentheses } from "../parentheses/PurposeParentheses";

// １グループ内で現れる主な情報の順序。数値は文字列中の位置ではない。
// rank → right → shareSymbol → acquisition → action と進み、同じ位置以下へ
// 戻ったら次のグループにする。null は位置を変えず、前後のチャンクと一緒に残す。
const positions = {
  rank: 0,
  right: 1,
  shareSymbol: 2,
  exceptSymbol: null,
  allCoOwnersSymbol: null,
  acquisition: 3,
  action: 4,
  rankSymbol: null,
  sectionType: null,
  scope: null,
  fraction: null,
  separator: null,
  text: null,
} as const satisfies Record<PurposeChunk["kind"], number | null>;

/**
 * 持分権者の括弧を外した分類済みチャンクを、読点と情報の並び順によって分ける。
 * 「１番地上権（乙某持分）抵当権設定」は、地上権までと抵当権設定に分かれる。
 * この段階では権利の対象関係や、省略された権利・動作の補完は行わない。
 * @param purposeChunks 記載順に分類された目的欄のチャンク。
 * @returns 記載順のチャンクグループ。移せる名義人候補がない持分指定は null。
 */
export function buildPurposeChunkGroups(
  purposeChunks: readonly PurposeChunk[],
): PurposeChunk[][] | null {
  const scanningChunks = unwrapShareHolderParentheses(purposeChunks);
  const chunkGroups: PurposeChunk[][] = [];
  let curChunkGroup: PurposeChunk[] = [];
  let curPosition = -1;
  let inParentheses = false;

  for (const chunk of scanningChunks) {
    // 括弧内の順位・持分・読点は、外側の新しいグループの始まりとは見なさない。
    // 開き括弧を持分の位置とし、閉じた直後に right が来れば別グループにする。
    if (chunk.text === "（") {
      curChunkGroup.push(chunk);
      inParentheses = true;
      curPosition = Math.max(curPosition, positions.shareSymbol);
      continue;
    }
    if (inParentheses) {
      curChunkGroup.push(chunk);
      if (chunk.text === "）") inParentheses = false;
      continue;
    }

    // 外側の読点は境界として独立させる。後段で読点による列挙と
    // right → right のような位置の戻りを区別できるようにする。
    if (chunk.text === "、") {
      if (curChunkGroup.length > 0) chunkGroups.push(curChunkGroup);
      chunkGroups.push([chunk]);
      curChunkGroup = [];
      curPosition = -1;
      continue;
    }

    const nextPosition = positions[chunk.kind];
    // 等しい位置も区切る。「地上権抵当権設定」の right → right や
    // 「変更抹消」の action → action は、それぞれ別グループになる。
    if (nextPosition !== null && nextPosition <= curPosition) {
      if (curChunkGroup.length > 0) chunkGroups.push(curChunkGroup);
      curChunkGroup = [];
      curPosition = -1;
    }

    // text・scope・fraction などは残すが、位置は進めない。
    curChunkGroup.push(chunk);
    if (nextPosition !== null) curPosition = nextPosition;
  }
  if (curChunkGroup.length > 0) chunkGroups.push(curChunkGroup);

  return moveTextBeforeShareSymbol(chunkGroups);
}

/**
 * 目的欄に括弧が１組だけある前提で、持分権者の括弧だけを外す。
 * 「地上権（甲、乙持分）」は「地上権甲、乙持分」と同じチャンク列にする。
 * @param chunks 分類済みの目的欄全体のチャンク。
 * @returns 持分権者の括弧だけを中身に置き換えた新しい配列。
 */
function unwrapShareHolderParentheses(
  chunks: readonly PurposeChunk[],
): PurposeChunk[] {
  const openIndex = chunks.findIndex((chunk) => chunk.text === "（");
  if (openIndex === -1) return [...chunks];

  const closeIndex = chunks.findIndex(
    (chunk, index) => index > openIndex && chunk.text === "）",
  );
  if (closeIndex === -1) return [...chunks];

  const parentheses = PurposeParentheses.classify(
    chunks.slice(openIndex, closeIndex + 1),
  );
  if (parentheses.kind !== "shareHolder") return [...chunks];

  return [
    ...chunks.slice(0, openIndex),
    ...parentheses.chunks,
    ...chunks.slice(closeIndex + 1),
  ];
}

/**
 * 先頭が「持分」のグループへ、直前のグループ末尾にある名義人候補の text を移す。
 * 各チャンクの text だけを示すと、次のように変わる。
 * 入力: [["甲", "持分", "２分の１", "，乙"], ["持分", "３分の１", "移転"]]
 * まず前のグループ末尾の「，乙」を取り除き、先頭の「，」を外す。
 * 次に「乙」を後ろのグループの先頭へ置く。
 * 出力: [["甲", "持分", "２分の１"], ["乙", "持分", "３分の１", "移転"]]
 * @param groups 位置と読点で分けた記載順のチャンクグループ。
 * @returns 持分権者名の候補を移した配列。直前の末尾に text がないか、移す文字が空なら null。
 */
function moveTextBeforeShareSymbol(
  groups: readonly (readonly PurposeChunk[])[],
): PurposeChunk[][] | null {
  const result = groups.map((group) => [...group]);

  for (let index = 0; index < result.length; index++) {
    const current = result[index];
    if (current[0]?.kind !== "shareSymbol") continue;

    const previous = result[index - 1];
    const last = previous?.at(-1);
    if (!previous || last?.kind !== "text") return null;

    const holderText = last.text.replace(/^，/u, "");
    if (holderText === "") return null;

    previous.pop();
    current.unshift({ ...last, text: holderText });
  }

  return result;
}
