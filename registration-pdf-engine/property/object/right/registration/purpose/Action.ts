import { ActionType } from "../../constants/ActionType";

/** 登記の目的から読み取った一つの動作を表す。 */
export class Action {
  /** 判定済みの動作の種類を保持する。 */
  constructor(readonly type: ActionType) {}

  /** 保存・設定・質入なら、権利モデルの生成対象として true を返す。 */
  isRightCreation(): boolean {
    return (
      this.type === ActionType.PRESERVATION ||
      this.type === ActionType.ESTABLISHMENT ||
      this.type === ActionType.PLEDGE
    );
  }
}
