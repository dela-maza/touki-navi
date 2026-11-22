import type { MatterItemExtraction } from "../matters/MatterItem";
import type { HolderChangePurpose } from "../purpose/kou/HolderChangePurpose";
import type { RankType } from "../rank/RankType";
import type { Receipt } from "../receipt/Receipt";

/** 甲区の登記名義人表示事項に関する付記登記。人物の同定と変更値の適用は後で行う。 */
export type HolderChange = {
  readonly rankType: Exclude<RankType, "主登記">;
  readonly purpose: HolderChangePurpose;
  readonly receipt: Receipt;
  readonly matters: MatterItemExtraction;
  readonly targetHolderIds: readonly string[] | null;
};
