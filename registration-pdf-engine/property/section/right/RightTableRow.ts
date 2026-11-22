import { formatVerticalRankGroup } from "./formatVerticalRankGroup";

/*------------------------------------------------------------------------------------
 * 権利部Tableの1行
 *------------------------------------------------------------------------------------*/
export type RightTableRow = {
  // 順位番号
  readonly rankNumber: string;

  // 登記の目的
  readonly registrationPurpose: string;

  // 受付年月日・受付番号
  readonly receipt: string;

  // 権利者その他の事項
  readonly rightHolderAndOtherMatters: string;
};

/** 4つのセルから権利部Tableの1行を生成する。 */
export function createRightTableRow(cells: readonly string[]): RightTableRow {
  if (cells.length !== 4) {
    throw new Error(
      `権利部Tableの列数が一致しません。` +
        `期待値: 4, 実際値: ${cells.length}`,
    );
  }

  return {
    rankNumber: formatVerticalRankGroup(cells[0]), // 縦向き括弧内の物理改行だけを整形する。
    registrationPurpose: cells[1], // 権利部は意味上の改行が未判定なので、物理改行を残す。
    receipt: cells[2],
    rightHolderAndOtherMatters: cells[3],
  };
}
