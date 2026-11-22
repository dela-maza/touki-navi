/*------------------------------------------------------------------------------------
 * 共同担保目録Tableの1行
 *------------------------------------------------------------------------------------*/
export type JointCollateralTableRow = {
    // 番号
    readonly number: string

    // 担保の目的である権利の表示
    readonly securedRightDescription: string

    // 順位番号
    readonly rankNumber: string

    // 予備
    readonly remarks: string
}

/** 4つのセルから共同担保目録Tableの1行を生成する。 */
export function createJointCollateralTableRow(
    cells: readonly string[],
): JointCollateralTableRow {
    if (cells.length !== 4) {
        throw new Error(
            `共同担保目録Tableの列数が一致しません。` +
            `期待値: 4, 実際値: ${cells.length}`,
        )
    }

    // 現段階では、全列の物理改行をLINE_BREAKのまま保持する。
    return {
        number: cells[0],
        securedRightDescription: cells[1],
        rankNumber: cells[2],
        remarks: cells[3],
    }
}
