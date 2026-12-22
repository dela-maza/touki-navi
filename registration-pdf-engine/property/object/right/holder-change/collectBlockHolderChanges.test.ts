import { describe, expect, it } from "vitest";
import { SectionType } from "../../../physical/section/SectionType";
import { createRightTableRow } from "../../../physical/section/right/RightTableRow";
import { TableFrame } from "../../../physical/frame/TableFrame";
import { RightSection } from "../../../physical/section/right/RightSection";
import { RightRegistration } from "../registration/RightRegistration";
import { collectBlockHolderChanges } from "../registration/resolveValidHolders";

describe("collectBlockHolderChanges", () => {
  it("名変だけを新しい順に返す", () => {
    const oldChange = createRightTableRow([
      "付記１号",
      "１番登記名義人住所変更",
      "令和３年１月１日↩第１号",
      "原因　住所移転↩住所　熊本市１番地",
    ]);
    const other = createRightTableRow([
      "付記２号",
      "所有権更正",
      "令和３年２月１日↩第２号",
      "原因　錯誤↩住所　熊本市２番地",
    ]);
    const newChange = createRightTableRow([
      "付記３号",
      "１番登記名義人住所更正",
      "令和３年３月１日↩第３号",
      "原因　錯誤↩住所　熊本市３番地",
    ]);
    const main = createRightTableRow([
      "１",
      "所有権移転",
      "令和２年１月１日↩第１号",
      "原因　売買",
    ]);
    const section = new RightSection(
      "",
      SectionType.KOU_RIGHT,
      new TableFrame([main, oldChange, other, newChange]),
    );
    const registration = RightRegistration.fromSection(section);
    expect(registration).not.toBeNull();
    if (registration === null) return;

    const models = registration.rows.map((row) => row.model);
    expect(
      collectBlockHolderChanges(models).map(
        (change) => change.address,
      ),
    ).toEqual(["熊本市３番地", "熊本市１番地"]);
  });
});
