import type { RightSection } from "../../../registration-pdf-engine/property/section/right/RightSection";
import type { RightTableRow } from "../../../registration-pdf-engine/property/section/right/RightTableRow";

/** 画面で選択した権利部の行と、その行を特定するための情報。 */
export type SelectedRightRow = {
  readonly sectionType: RightSection["sectionType"];
  readonly rowIndex: number;
  readonly row: RightTableRow;
};

