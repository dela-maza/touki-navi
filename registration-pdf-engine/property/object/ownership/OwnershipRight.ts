import type { RegisteredHolder } from "../registered-holder/RegisteredHolder";
import type { RegisteredShare } from "../../../../shared/share/Share";
import { RightType } from "../constants/RightType";
import { Right } from "../right/Right";

/** 主登記に記録された所有権の登記名義人と、その時点で明示された持分。 */
export type OwnershipRegisteredHolder = RegisteredHolder & {
  /** 持分の記載がない場合は null。1/1 と推定しない。 */
  readonly share: RegisteredShare | null;
};

/** 主登記に記録された共有物分割禁止の定め。共有者全体にかかる。 */
export type PartitionProhibition = {
  /** 登記簿の記載をそのまま保持する。期間などの解釈は後で行う。 */
  readonly originalText: string;
};

/** 一つの主登記に記録された所有権。後続登記を反映した現在値は別に計算する。 */
export class OwnershipRight extends Right {
  readonly kind: RightType = "所有権";
  readonly registeredHolders: readonly OwnershipRegisteredHolder[];

  constructor(
    registeredHolders: readonly OwnershipRegisteredHolder[],
    readonly partitionProhibition: PartitionProhibition | null = null
  ) {
    super();
    this.registeredHolders = [...registeredHolders];
  }
}
