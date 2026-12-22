import { removeSpacesAndLineBreaks } from "../../../../../shared/text/removeSpaces";
import { ActionType } from "../constants/ActionType";
import type { RightRegistrationItem } from "../registration/RightRegistrationItem";
import { Cause } from "../registration/matter/cause/Cause";
import { readHolderChangeValues } from "./createHolderChange";

/** 一行に記録された登記名義人の変更・更正を保持する。 */
export class HolderChange {
  /** 事項欄の項目名、変更後の値、原因と未解釈の項目を保持する。 */
  constructor(
    readonly item: string,
    readonly address: string | null,
    readonly name: string | null,
    readonly cause: Cause | null,
    readonly remains: Record<string, string>,
  ) {}

  /** 名変・更正の行から値を読み取る。対象外や読み取れない場合は null。 */
  static fromItem(item: RightRegistrationItem): HolderChange | null {
    const text = removeSpacesAndLineBreaks(item.purpose.originalText);
    if (text.endsWith(ActionType.CANCELLATION)) return null;

    const isHolderChange =
      text.includes("登記名義人") &&
      (text.includes(ActionType.CHANGE) || text.includes(ActionType.CORRECTION));
    if (!isHolderChange) return null;

    const values = readHolderChangeValues(item.matterRecord);
    if (values === null) return null;

    return new HolderChange(
      values.item,
      values.address,
      values.name,
      Cause.fromText(values.cause),
      values.remains,
    );
  }
}

/** 登記名義人表示事項の変更・更正で示された値。対象者の特定と適用は後で行う。 */
export type HolderChangeValues = {
  readonly cause: string;
  /** 事項欄に記された項目名。例:「共有者奥田千里の住所」。 */
  readonly item: string;
  readonly address: string | null;
  readonly name: string | null;
  /** 原因・名義人の項目に続く、未解釈の登記事項。 */
  readonly remains: Record<string, string>;
};
