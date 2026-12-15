import type { RightSection } from "../../../registration-pdf-engine/property/physical/section/right/RightSection";
import type { RightRegistrationRow } from "../../../registration-pdf-engine/property/object/right/registration/RightRegistration";
import type { RegisteredHolder } from "../../../registration-pdf-engine/property/object/right/registered-person/RegisteredHolder";

/** 画面で選択した権利部の行と、その行を特定するための情報。 */
export type SelectedRightRow = {
  readonly sectionType: RightSection["sectionType"];
  readonly row: RightRegistrationRow;
  /** この行が権利の起点なら、変更を反映した名義人を共有者ごとに保持する。 */
  readonly validHolders: readonly RegisteredHolder[] | null;
};

